import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import { fenceActiveSession, readActiveSession, parseSessionIdentity, resolveSessionIdentity, type SessionIdentityResolver } from "../auth/session-authority";
import { fenceActiveGrant } from "../auth/transactional-authorization";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { Category } from "../models/category";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { SellerProfile, Shop } from "../models/seller-shop";
import { createSellerApplicationServiceRepository } from "./seller-application-service";

const id = z.string().regex(/^[a-f0-9]{24}$/i).transform(value => value.toLowerCase());
const sku = z.string().min(1).max(80).regex(/^[A-Z0-9][A-Z0-9._-]*$/);
const priceMinor = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const currency = z.string().regex(/^[A-Z]{3}$/);
const condition = z.enum(["new", "refurbished", "used"]);
const timestamp = z.string().refine(value => {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
});
const offerFields = { sellerSku: sku, priceMinor, currency, condition };
const createInput = z.strictObject({ shopId: id, productId: id, variantId: id.optional(), ...offerFields });
const editInput = z.strictObject({ shopId: id, listingId: id, expectedUpdatedAt: timestamp, ...offerFields });
const listInput = z.strictObject({ shopId: id, after: id.optional() });
const projection = z.object({
  listingId: id, productId: id, variantId: id.nullable(), ...offerFields,
  status: z.enum(["draft", "pendingReview", "active", "suspended"]), updatedAt: timestamp,
});
type ListingView = z.output<typeof projection>;
type Offer = Pick<ListingView, "sellerSku" | "priceMinor" | "currency" | "condition">;
type ListingPolicyRequest = Readonly<Offer & {
  action: "create" | "edit"; shopId: string; sellerId: string; productId: string;
  variantId: string | null; categoryId: string; listingId?: string;
}>;
type Failure = "invalid" | "unauthenticated" | "forbidden" | "not_found" | "conflict" | "unavailable";
type Result<T extends object> = ({ ok: true } & T) | { ok: false; code: Failure };
type Dependencies = {
  resolveSession?: SessionIdentityResolver;
  repository?: Pick<ReturnType<typeof createSellerApplicationServiceRepository>, "connect" | "runTransaction">;
  // Trusted server-only configuration contract. No live resolver is wired.
  // A resolver must verify approved product/category, currency and market rules
  // transactionally and remain safe on transaction retry.
  authorizeListingDraft?: (request: ListingPolicyRequest, userId: string, session: ClientSession) => Promise<boolean>;
};
class Denied extends Error {
  constructor(readonly code: Failure) { super(code); }
}
async function transact<T extends object>(deps: Dependencies, mode: "read" | "write",
  work: (userId: string, session: ClientSession) => Promise<T>): Promise<Result<T>> {
  try {
    const actor = parseSessionIdentity(await (deps.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repo = deps.repository ?? createSellerApplicationServiceRepository();
    await repo.connect();
    return await repo.runTransaction(async session => {
      const valid = mode === "write" ? await fenceActiveSession(actor.userId, session, actor.sessionId)
        : await readActiveSession(actor.userId, session, actor.sessionId);
      if (!valid) throw new Denied("forbidden");
      return { ...await work(actor.userId, session), ok: true as const };
    });
  } catch (error) {
    if (error instanceof Denied) return { ok: false, code: error.code };
    if (error && typeof error === "object" && "code" in error && error.code === 11000)
      return { ok: false, code: "conflict" };
    return { ok: false, code: "unavailable" };
  }
}

async function ownedShop(shopId: string, userId: string, session: ClientSession, mode: "read" | "write") {
  const grant = mode === "write"
    ? (await fenceActiveGrant(userId, { role: "seller", scopeId: shopId }, session)).length === 1
    : Boolean(await AccessGrant.exists({ userId, scopeId: shopId, role: "seller", status: "active",
      $expr: { $and: [
        { $eq: ["$userId", new Types.ObjectId(userId)] },
        { $eq: ["$scopeId", new Types.ObjectId(shopId)] },
        { $eq: ["$role", "seller"] }, { $eq: ["$status", "active"] },
      ] },
    }).session(session));
  if (!grant) throw new Denied("not_found");
  const shop = await Shop.findById(shopId).select({ sellerId: 1, status: 1 }).session(session).lean();
  const seller = id.safeParse(shop?.sellerId?.toString());
  if (!shop || !seller.success) throw new Denied("not_found");
  const parentFilter = {
    _id: seller.data, ownerUserId: userId, status: "approved",
    $expr: { $and: [
      { $eq: ["$ownerUserId", new Types.ObjectId(userId)] },
      { $eq: ["$status", "approved"] },
    ] },
  };
  if (mode === "read") {
    if (!await SellerProfile.exists(parentFilter).session(session)) throw new Denied("not_found");
  } else {
    const parent = await SellerProfile.updateOne(parentFilter,
      { $set: { managementWriteToken: randomUUID() } }, { session, timestamps: false });
    if (parent.modifiedCount !== 1) throw new Denied("not_found");
    if (shop.status !== "draft" && shop.status !== "active") throw new Denied("conflict");
    const fenced = await Shop.updateOne({ _id: shopId, sellerId: seller.data, status: shop.status,
      $expr: { $and: [
        { $eq: ["$sellerId", new Types.ObjectId(seller.data)] },
        { $eq: ["$status", shop.status] },
      ] },
    }, { $set: { managementWriteToken: randomUUID() } }, { session, timestamps: false });
    if (fenced.modifiedCount !== 1) throw new Denied("conflict");
  }
  return seller.data;
}

function project(row: { _id: unknown; productId: unknown; variantId?: unknown; sellerSku: unknown;
  priceMinor: unknown; currency: unknown; condition: unknown; status: unknown; updatedAt: unknown }): ListingView {
  return projection.parse({
    listingId: String(row._id), productId: String(row.productId),
    variantId: row.variantId == null ? null : String(row.variantId),
    sellerSku: row.sellerSku, priceMinor: row.priceMinor, currency: row.currency,
    condition: row.condition, status: row.status,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : null,
  });
}

/** Only existing approved canonical identities may be referenced by these draft commands.
 * This is not publication eligibility: the full catalogue graph and policy must
 * be revalidated at review/publication, including concurrent catalogue changes.
 */
async function draftCategory(productId: string, variantId: string | null, session: ClientSession) {
  const product = await Product.findOne({ _id: productId, status: "approved" })
    .select({ categoryId: 1, status: 1 }).session(session).lean();
  const category = id.safeParse(product?.categoryId?.toString());
  if (product?.status !== "approved" || !category.success ||
      !await Category.exists({ _id: category.data, $expr: { $eq: ["$isActive", true] } }).session(session))
    throw new Denied("conflict");
  if (variantId && !await ProductVariant.exists({ _id: variantId,
    $expr: { $and: [
      { $eq: ["$productId", new Types.ObjectId(productId)] },
      { $eq: ["$status", "approved"] },
    ] },
  }).session(session)) throw new Denied("conflict");
  return category.data;
}
async function record(userId: string, shopId: string, listingId: string, action: "seller.listing.draft_created" | "seller.listing.draft_edited",
  changedFields: string[], session: ClientSession) {
  await AuditEvent.create([{ actorType: "user", actorUserId: userId, action, targetType: "listing",
    targetId: listingId, scopeType: "shop", scopeId: shopId, outcome: "success", requestId: randomUUID(), changedFields,
  }], { session });
}

export function listOwnedShopListings(input: unknown, deps: Dependencies = {}) {
  const parsed = listInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const { shopId, after } = parsed.data;
  return transact(deps, "read", async (userId, session) => {
    const sellerId = await ownedShop(shopId, userId, session, "read");
    const rows = await Listing.find({ shopId, sellerId,
      $expr: { $and: [
        { $eq: ["$shopId", new Types.ObjectId(shopId)] },
        { $eq: ["$sellerId", new Types.ObjectId(sellerId)] },
      ] }, ...(after ? { _id: { $gt: new Types.ObjectId(after) } } : {}),
    }).sort({ _id: 1 }).limit(21).maxTimeMS(2500).session(session).lean();
    const listings = rows.slice(0, 20).map(project);
    return { listings, nextCursor: rows.length > 20 ? listings[19].listingId : null };
  });
}

export function createOwnedListingDraft(input: unknown, deps: Dependencies = {}) {
  const parsed = createInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const { shopId, productId, variantId, ...offer } = parsed.data;
  return transact(deps, "write", async (userId, session) => {
    if (!deps.authorizeListingDraft) throw new Denied("forbidden");
    const sellerId = await ownedShop(shopId, userId, session, "write");
    const categoryId = await draftCategory(productId, variantId ?? null, session);
    if (await deps.authorizeListingDraft(Object.freeze({ action: "create", shopId, sellerId, productId,
      variantId: variantId ?? null, categoryId, ...offer }), userId, session) !== true) throw new Denied("forbidden");
    const [row] = await Listing.create([{ shopId, sellerId, productId, ...(variantId ? { variantId } : {}),
      ...offer, status: "draft",
    }], { session });
    const listing = project(row);
    await record(userId, shopId, listing.listingId, "seller.listing.draft_created",
      ["shopId", "sellerId", "productId", ...(variantId ? ["variantId"] : []), "sellerSku", "priceMinor", "currency", "condition", "status"], session);
    return { listing };
  });
}

export function editOwnedListingDraft(input: unknown, deps: Dependencies = {}) {
  const parsed = editInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const { shopId, listingId, expectedUpdatedAt, ...offer } = parsed.data;
  return transact(deps, "write", async (userId, session) => {
    if (!deps.authorizeListingDraft) throw new Denied("forbidden");
    const sellerId = await ownedShop(shopId, userId, session, "write");
    const filter = { _id: listingId, shopId, sellerId, $expr: { $and: [
      { $eq: ["$shopId", new Types.ObjectId(shopId)] }, { $eq: ["$sellerId", new Types.ObjectId(sellerId)] },
    ] } };
    const row = await Listing.findOne(filter).session(session).lean();
    if (!row) throw new Denied("not_found");
    const current = project(row);
    if (current.status !== "draft" || current.updatedAt !== expectedUpdatedAt) throw new Denied("conflict");
    const changed = (Object.keys(offer) as Array<keyof Offer>).filter(key => current[key] !== offer[key]);
    if (!changed.length) throw new Denied("conflict");
    const categoryId = await draftCategory(current.productId, current.variantId, session);
    if (await deps.authorizeListingDraft(Object.freeze({ action: "edit", shopId, sellerId, listingId,
      productId: current.productId, variantId: current.variantId, categoryId, ...offer }), userId, session) !== true)
      throw new Denied("forbidden");
    const updatedAt = new Date(Math.max(Date.now(), new Date(expectedUpdatedAt).getTime() + 1));
    if (!Number.isFinite(updatedAt.getTime())) throw new Denied("unavailable");
    const updated = await Listing.updateOne({ ...filter, status: "draft", updatedAt: new Date(expectedUpdatedAt) },
      { $set: { ...offer, updatedAt } }, { session, timestamps: false, runValidators: true });
    if (updated.modifiedCount !== 1) throw new Denied("conflict");
    await record(userId, shopId, listingId, "seller.listing.draft_edited", [...changed, "updatedAt"], session);
    return { listing: { ...current, ...offer, updatedAt: updatedAt.toISOString() } };
  });
}
