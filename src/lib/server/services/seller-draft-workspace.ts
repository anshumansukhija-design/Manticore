import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import {
  isSellerApplicationTestEnabled,
} from "../auth/seller-application-test-gate";

import {
  isBoundAccountSessionActive,
} from "../auth/account-session-authority";

import { SellerProfile, Shop } from "../models/seller-shop";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { sellerListingDraftInput } from "./seller-listing-draft-input";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";

import {
  advancePlatformAuthorityFence,
} from "./seller-approval-fence";

const id = z.string().regex(/^[a-f0-9]{24}$/);
const timestamp = z.iso.datetime({ precision: 3 });
const name = z.string().trim().min(2).max(160)
  .refine(value => !/[\p{Cc}\p{Cf}]/u.test(value));
const description = z.string().trim().max(2000)
  .refine(value => !/[\u0000-\u0008\u000b-\u001f\u007f]/.test(value));

const sessionSchema = z.strictObject({
  userId: id,
  sessionId: z.string().regex(/^[a-f0-9]{64}$/),
  epoch: z.number().int().nonnegative(),
});

const querySchema = z.strictObject({
  before: id.optional(),
  q: z.string().trim().max(80).optional(),
});

const commandSchema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("profile"),
    expectedUpdatedAt: timestamp,
    displayName: name,
  }),
  z.strictObject({
    action: z.literal("create"),
    expectedUpdatedAt: timestamp,
    name,
    description,
  }),
  z.strictObject({
    action: z.literal("edit"),
    shopId: id,
    expectedUpdatedAt: timestamp,
    name,
    description,
  }),
]);

const profileSchema = z.object({
  _id: z.instanceof(Types.ObjectId),
  ownerUserId: z.instanceof(Types.ObjectId),
  displayName: name,
  slug: z.string(),
  status: z.literal("draft"),
  syntheticWorkspace: z.literal(true),
  updatedAt: z.date(),
});

const shopSchema = z.object({
  _id: z.instanceof(Types.ObjectId),
  sellerId: z.instanceof(Types.ObjectId),
  name,
  description,
  slug: z.string(),
  status: z.literal("draft"),
  syntheticWorkspace: z.literal(true),
  updatedAt: z.date(),
});

type Actor = z.infer<typeof sessionSchema>;

type Dependencies = {
  resolveSession?: () => Promise<unknown>;
};

type Failure =
  | "invalid"
  | "disabled"
  | "unauthenticated"
  | "forbidden"
  | "conflict"
  | "unavailable";

class Denied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

export async function sellerDraftWorkspaceEnabled() {
  if (!isSellerApplicationTestEnabled(process.env)) {
    return false;
  }

  const { env } = await import("../env");
  return env.MONGODB_URI === process.env.MONGODB_URI;
}

async function resolveSession() {
  const { auth } = await import("../../../auth");
  const session = await auth();
  const binding = session as {
    manticoreSessionId?: unknown;
    manticoreSessionEpoch?: unknown;
  } | null;

  return {
    userId: session?.user?.id,
    sessionId: binding?.manticoreSessionId,
    epoch: binding?.manticoreSessionEpoch,
  };
}

async function resolveActor(dependencies: Dependencies) {
  if (!await sellerDraftWorkspaceEnabled()) {
    throw new Denied("disabled");
  }

  const actor = sessionSchema.safeParse(
    await (dependencies.resolveSession ?? resolveSession)(),
  );

  if (!actor.success) {
    throw new Denied("unauthenticated");
  }

  return actor.data;
}

function failure(error: unknown) {
  const duplicate =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000;

  return {
    ok: false as const,
    code: error instanceof Denied
      ? error.code
      : duplicate ? "conflict" as const : "unavailable" as const,
  };
}

async function assertActor(actor: Actor, session: ClientSession) {
  if (!await isBoundAccountSessionActive(
    actor.userId, actor.sessionId, actor.epoch, session,
  )) {
    throw new Denied("forbidden");
  }
}

async function ownedProfile(actor: Actor, session: ClientSession) {
  const row = await SellerProfile.findOne({
    ownerUserId: actor.userId,
    status: "draft",
    syntheticWorkspace: true,
    slug: `synthetic-workspace-${actor.userId}`,
  }).session(session).lean();

  if (!row) throw new Denied("forbidden");

  const profile = profileSchema.parse(row);

  if (profile.ownerUserId.toHexString() !== actor.userId) {
    throw new Denied("forbidden");
  }

  return profile;
}

async function ownedDraftShop(
  shopId: string,
  sellerId: Types.ObjectId,
  session: ClientSession,
) {
  const raw = await Shop.findOne({
    _id: shopId,
    sellerId: sellerId,
    status: "draft",
    syntheticWorkspace: true,
  }).session(session).lean();

  if (!raw) throw new Denied("forbidden");

  const shop = shopSchema.parse(raw);

  if (!shop.sellerId.equals(sellerId) ||
      shop.slug !== `synthetic-workspace-${shop._id.toHexString()}`) {
    throw new Denied("forbidden");
  }
  return shop;
}

function nextTime(previous: Date) {
  return new Date(Math.max(Date.now(), previous.getTime() + 1));
}

function literalSearch(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Point-in-time private read.
 * Never a seller approval or privilege token.
 */
export async function readSellerDraftWorkspace(
  input: unknown,
  dependencies: Dependencies = {},
) {
  const query = querySchema.safeParse(input);

  if (!query.success) {
    return { ok: false as const, code: "invalid" as const };
  }

  try {
    const actor = await resolveActor(dependencies);
    const { connectToDatabase } = await import("../db");
    const database = await connectToDatabase();

    return await database.connection.transaction(async session => {
      await assertActor(actor, session);
      const profile = await ownedProfile(actor, session);

      const scope = {
        sellerId: profile._id,
        status: "draft",
        syntheticWorkspace: true,
      };

      const filter = {
        ...scope,
        ...(query.data.before
          ? { _id: { $lt: new Types.ObjectId(query.data.before) } }
          : {}),
        ...(query.data.q
          ? { name: { $regex: literalSearch(query.data.q), $options: "i" } }
          : {}),
      };

      const rows = await Shop.find(filter)
        .sort({ _id: -1 })
        .limit(21)
        .maxTimeMS(5000)
        .session(session)
        .lean();

      const shops = rows.slice(0, 20).map((raw: unknown) => {
        const row = shopSchema.parse(raw);

        if (!row.sellerId.equals(profile._id) ||
            row.slug !== `synthetic-workspace-${row._id.toHexString()}`) {
          throw new Denied("unavailable");
        }

        return {
          id: row._id.toHexString(),
          name: row.name,
          description: row.description,
          status: row.status,
          updatedAt: row.updatedAt.toISOString(),
        };
      });

      const shopCount = await Shop.countDocuments(scope)
        .maxTimeMS(5000)
        .session(session);

      return {
        ok: true as const,
        profile: {
          displayName: profile.displayName,
          updatedAt: profile.updatedAt.toISOString(),
          status: profile.status,
        },
        shopCount,
        shops,
        nextBefore: rows.length > 20
          ? shops[shops.length - 1].id
          : null,
      };
    });
  } catch (error) {
    return failure(error);
  }
}

/**
 * Exact owner-scoped private shop detail.
 * No public or administrator ownership override.
 */
export async function readSellerDraftShop(
  input: unknown,
  dependencies: Dependencies = {},
) {
  const parsed = z.strictObject({
    shopId: id,
    query: z.string().trim().max(80).optional(),
    product: id.optional(),
    after: id.optional(),
  }).safeParse(input);

  if (!parsed.success) {
    return { ok: false as const, code: "invalid" as const };
  }

  try {
    const actor = await resolveActor(dependencies);
    const { connectToDatabase } = await import("../db");
    const database = await connectToDatabase();

    return await database.connection.transaction(async session => {
      await assertActor(actor, session);
      const profile = await ownedProfile(actor, session);

      const shop = await ownedDraftShop(parsed.data.shopId, profile._id, session);
      const { query, product, after } = parsed.data;
      const search = query ? { $regex: literalSearch(query), $options: "i" } : undefined;
      const cursor = after ? { _id: { $gt: new Types.ObjectId(after) } } : {};
      const selected = product
        ? await Product.findOne({ _id: product, status: "approved" })
            .select({ name: 1 }).session(session).lean()
        : null;
      const options: { id: string; label: string; detail: string }[] = [];
      if (selected) {
        const rows = await ProductVariant.find({
          productId: selected._id, status: "approved", ...cursor,
          ...(search ? { label: search } : {}),
        }).select({ label: 1, variantKey: 1 }).sort({ _id: 1 }).limit(21)
          .maxTimeMS(5000).session(session).lean();
        for (const row of rows) {
          options.push({ id: String(row._id), label: String(row.label), detail: String(row.variantKey) });
        }
      } else if (!product && query) {
        const rows = await Product.find({
          status: "approved", name: search, ...cursor,
        }).select({ name: 1, slug: 1 }).sort({ _id: 1 }).limit(21)
          .maxTimeMS(5000).session(session).lean();
        for (const row of rows) {
          options.push({ id: String(row._id), label: String(row.name), detail: String(row.slug) });
        }
      }

      const recentListings = await Listing.find({
        sellerId: profile._id,
        shopId: shop._id,
        status: "draft",
      }).select({ sellerSku: 1 }).sort({ _id: -1 }).limit(10)
        .maxTimeMS(5000).session(session).lean();

      return {
        ok: true as const,
        catalogue: {
          product: selected ? { id: String(selected._id), name: String(selected.name) } : null,
          options: options.slice(0, 20),
          next: options.length > 20 ? options[19].id : null,
        },
        recentDraftSkus: recentListings.map(row => String(row.sellerSku)),
        shop: {
          id: shop._id.toHexString(),
          name: shop.name,
          description: shop.description,
          status: shop.status,
          updatedAt: shop.updatedAt.toISOString(),
        },
      };
    });
  } catch (error) {
    return failure(error);
  }
}

export async function changeSellerDraftWorkspace(
  input: unknown,
  dependencies: Dependencies = {},
) {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false as const, code: "invalid" as const };
  }

  try {
    const actor = await resolveActor(dependencies);
    const command = parsed.data;
    const { connectToDatabase } = await import("../db");
    const database = await connectToDatabase();

    await Promise.all([
      SellerProfile.init(),
      Shop.init(),
      AuditEvent.init(),
    ]);

    return await database.connection.transaction(async session => {
      await advancePlatformAuthorityFence(session);
      await assertActor(actor, session);

      const profile = await ownedProfile(actor, session);

      let targetId = profile._id.toHexString();
      let targetType = "seller_profile";
      let changedFields: string[];

      if (command.action === "profile" || command.action === "create") {
        if (profile.updatedAt.toISOString() !== command.expectedUpdatedAt) {
          throw new Denied("conflict");
        }

        const updatedAt = nextTime(profile.updatedAt);
        const result = await SellerProfile.updateOne({
          _id: profile._id,
          ownerUserId: actor.userId,
          status: "draft",
          syntheticWorkspace: true,
          updatedAt: profile.updatedAt,
        }, {
          $set: {
            updatedAt,
            ...(command.action === "profile"
              ? { displayName: command.displayName }
              : {}),
          },
        }, { session, timestamps: false, runValidators: true });

        if (result.modifiedCount !== 1) {
          throw new Denied("conflict");
        }

        if (command.action === "profile") {
          changedFields = ["displayName", "updatedAt"];
        } else {
          const shopId = new Types.ObjectId();

          await Shop.create([{
            _id: shopId,
            sellerId: profile._id,
            name: command.name,
            description: command.description,
            slug: `synthetic-workspace-${shopId.toHexString()}`,
            status: "draft",
            syntheticWorkspace: true,
          }], { session });

          targetId = shopId.toHexString();
          targetType = "shop";
          changedFields = ["name", "description", "slug", "status"];
        }
      } else {
        const row = await Shop.findOne({
          _id: command.shopId,
          sellerId: profile._id,
          status: "draft",
          syntheticWorkspace: true,
        }).session(session).lean();

        if (!row) throw new Denied("forbidden");

        const shop = shopSchema.parse(row);

        if (!shop.sellerId.equals(profile._id) ||
            shop.slug !== `synthetic-workspace-${shop._id.toHexString()}`) {
          throw new Denied("forbidden");
        }

        if (shop.updatedAt.toISOString() !== command.expectedUpdatedAt) {
          throw new Denied("conflict");
        }

        const result = await Shop.updateOne({
          _id: shop._id,
          sellerId: profile._id,
          syntheticWorkspace: true,
          status: "draft",
          updatedAt: shop.updatedAt,
        }, {
          $set: {
            name: command.name,
            description: command.description,
            updatedAt: nextTime(shop.updatedAt),
          },
        }, { session, timestamps: false, runValidators: true });

        if (result.modifiedCount !== 1) {
          throw new Denied("conflict");
        }

        targetId = shop._id.toHexString();
        targetType = "shop";
        changedFields = ["name", "description", "updatedAt"];
      }

      await AuditEvent.create([{
        actorType: "user",
        actorUserId: actor.userId,
        action: `seller.workspace.${command.action}`,
        targetType,
        targetId,
        scopeType: "seller_profile",
        scopeId: profile._id.toHexString(),
        outcome: "success",
        requestId: randomUUID(),
        changedFields,
      }], { session });

      return { ok: true as const };
    });
  } catch (error) {
    return failure(error);
  }
}

/**
 * Explicit offline fixture provisioner.
 * No HTTP route, no approval, no privilege grant.
 */
export async function provisionSellerDraftFixture(ownerId: string) {
  if (!id.safeParse(ownerId).success ||
      !await sellerDraftWorkspaceEnabled()) {
    throw new Error("Exact isolated seller test configuration required.");
  }

  const { connectToDatabase } = await import("../db");
  const database = await connectToDatabase();

  await Promise.all([
    SellerProfile.init(),
    AuditEvent.init(),
  ]);

  return await database.connection.transaction(async session => {
    await advancePlatformAuthorityFence(session);

    const owner = await UserAccount.findOne({
      _id: ownerId,
      status: "active",
    }).select({ email: 1 }).session(session).lean();

    if (!owner || typeof owner.email !== "string" ||
        !/^[^@]+@example\.test$/.test(owner.email)) {
      throw new Error("Existing active fictional account required.");
    }

    const existing = await SellerProfile.findOne({
      ownerUserId: ownerId,
    }).session(session).lean();

    if (existing) {
      const parsed = profileSchema.safeParse(existing);

      if (!parsed.success ||
          parsed.data.slug !== `synthetic-workspace-${ownerId}` ||
          parsed.data.ownerUserId.toHexString() !== ownerId) {
        throw new Error("Existing non-fixture profile cannot be modified.");
      }

      return parsed.data._id.toHexString();
    }

    const profileId = new Types.ObjectId();

    await SellerProfile.create([{
      _id: profileId,
      ownerUserId: ownerId,
      displayName: "Fictional test seller",
      slug: `synthetic-workspace-${ownerId}`,
      status: "draft",
      syntheticWorkspace: true,
    }], { session });

    await AuditEvent.create([{
      actorType: "system",
      action: "seller.workspace.provisioned",
      targetType: "seller_profile",
      targetId: profileId.toHexString(),
      scopeType: "fixture_owner",
      scopeId: ownerId,
      outcome: "success",
      reason: "Explicit isolated fictional owner fixture",
      requestId: randomUUID(),
      changedFields: ["ownerUserId", "status", "syntheticWorkspace"],
    }], { session });

    return profileId.toHexString();
  });
}


const listingDraftCommand = z.strictObject({
  shopId: id,
  draft: sellerListingDraftInput,
});

const draftCurrencyCodes = new Set<string>(Intl.supportedValuesOf("currency"));

export async function createSellerListingDraft(
  input: unknown,
  dependencies: Dependencies = {},
) {
  const parsed = listingDraftCommand.safeParse(input);
  if (!parsed.success || !draftCurrencyCodes.has(parsed.data.draft.currency)) {
    return { ok: false as const, code: "invalid" as const };
  }

  try {
    const actor = await resolveActor(dependencies);
    const { connectToDatabase } = await import("../db");
    const database = await connectToDatabase();
    await Promise.all([Listing.init(), AuditEvent.init()]);

    const { shopId, draft } = parsed.data;
    return await database.connection.transaction(async session => {
      await advancePlatformAuthorityFence(session);
      await assertActor(actor, session);
      const profile = await ownedProfile(actor, session);
      const shop = await ownedDraftShop(shopId, profile._id, session);

      const product = await Product.exists({
        _id: draft.productId,
        status: "approved",
      }).session(session);
      if (!product) throw new Denied("invalid");

      if (draft.variantId) {
        const variant = await ProductVariant.exists({
          _id: draft.variantId,
          productId: draft.productId,
          status: "approved",
        }).session(session);
        if (!variant) throw new Denied("invalid");
      }

      const listingId = new Types.ObjectId();
      await Listing.create([{
        ...draft,
        _id: listingId,
        sellerId: profile._id,
        shopId: shop._id,
        status: "draft",
      }], { session });

      await AuditEvent.create([{
        actorType: "user",
        actorUserId: actor.userId,
        action: "seller.workspace.listing.create",
        targetType: "listing",
        targetId: listingId.toHexString(),
        scopeType: "seller_profile",
        scopeId: profile._id.toHexString(),
        outcome: "success",
        requestId: randomUUID(),
        changedFields: Object.keys(draft).concat("sellerId", "shopId", "status"),
      }], { session });

      return { ok: true as const, listingId: listingId.toHexString() };
    });
  } catch (error) {
    return failure(error);
  }
}
