import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import { fenceActiveSession, parseSessionIdentity, readActiveSession, resolveSessionIdentity, type SessionIdentityResolver } from "../auth/session-authority";
import { fenceActiveGrant } from "../auth/transactional-authorization";
import { AuditEvent } from "../models/audit-event";
import { AccessGrant } from "../models/access-grant";
import { SellerProfile, Shop } from "../models/seller-shop";
import { UserAccount } from "../models/user-account";
import { createSellerApplicationServiceRepository } from "./seller-application-service";

const id = z.string().regex(/^[a-f0-9]{24}$/i).transform(value => value.toLowerCase());
const slug = z.string().max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const name = z.string().min(1).max(160).refine(value => value === value.trim() && !/\p{Cc}/u.test(value));
const timestamp = z.date().transform(value => value.toISOString());
const profileStatus = z.enum(["draft", "pendingReview", "approved", "suspended", "closed"]);
const shopStatus = z.enum(["draft", "pendingReview", "active", "paused", "suspended", "closed"]);
const profileProjection = z.object({
  profileId: id, displayName: name, slug, status: profileStatus, updatedAt: timestamp,
});
const shopProjection = z.object({
  shopId: id, name, slug, description: z.string().max(2000), status: shopStatus, updatedAt: timestamp,
});
const listInput = z.strictObject({ after: id.optional() });
const pageSize = 20;
type Failure = "invalid" | "unauthenticated" | "forbidden" | "not_found" | "conflict" | "unavailable";
type Result<T extends object> = ({ ok: true } & T) | { ok: false; code: Failure };
type Dependencies = {
  resolveSession?: SessionIdentityResolver;
  repository?: Pick<ReturnType<typeof createSellerApplicationServiceRepository>, "connect" | "runTransaction">;
};
class Denied extends Error {
  constructor(readonly code: Failure) { super(code); }
}

async function read<T extends object>(deps: Dependencies, work: (userId: string, session: ClientSession) => Promise<T>): Promise<Result<T>> {
  try {
    const actor = parseSessionIdentity(await (deps.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repo = deps.repository ?? createSellerApplicationServiceRepository();
    await repo.connect();
    return await repo.runTransaction(async session => {
      if (!await readActiveSession(actor.userId, session, actor.sessionId)) throw new Denied("forbidden");
      return { ...await work(actor.userId, session), ok: true as const };
    });
  } catch (error) {
    return { ok: false, code: error instanceof Denied ? error.code : "unavailable" };
  }
}

function exactSellerGrant(userId: string) {
  return {
    userId, role: "seller", status: "active",
    $expr: { $and: [
      { $eq: ["$userId", new Types.ObjectId(userId)] },
      { $eq: ["$role", "seller"] },
      { $eq: ["$status", "active"] },
      { $eq: [{ $type: "$scopeId" }, "objectId"] },
    ] },
  };
}

/** The profile belongs to one account. A shop grant never conveys profile ownership. */
async function projectOwnedProfile(userId: string, session: ClientSession) {
  const row = await SellerProfile.findOne({ ownerUserId: userId,
    $expr: { $eq: ["$ownerUserId", new Types.ObjectId(userId)] } })
    .select({ displayName: 1, slug: 1, status: 1, updatedAt: 1 }).session(session).lean();
  return { profile: row ? profileProjection.parse({
    profileId: row._id.toString(), displayName: row.displayName, slug: row.slug,
    status: row.status, updatedAt: row.updatedAt,
  }) : null };
}

export function readOwnedSellerProfile(deps: Dependencies = {}) {
  return read(deps, projectOwnedProfile);
}

/** Only the requested, already granted shop can be read, including its draft state.
 * An approved bound seller with an active owner is required. No legacy ownership
 * inference, administrator override or staff write authority is established here.
 */
async function projectGrantedShop(shopId: string, session: ClientSession) {
  const shop = await Shop.findById(shopId)
    .select({ sellerId: 1, name: 1, slug: 1, description: 1, status: 1, updatedAt: 1 }).session(session).lean();
  if (!shop) return null;
  const sellerId = id.safeParse(shop.sellerId?.toString());
  if (!sellerId.success) return null;
  const seller = await SellerProfile.findOne({
    _id: sellerId.data, $expr: { $eq: ["$status", "approved"] },
  }).select({ ownerUserId: 1 }).session(session).lean();
  const owner = id.safeParse(seller?.ownerUserId?.toString());
  if (!owner.success || !await UserAccount.exists({
    _id: owner.data, $expr: { $eq: ["$status", "active"] },
  }).session(session)) return null;
  return shopProjection.parse({
    shopId: shop._id.toString(), name: shop.name, slug: shop.slug,
    description: shop.description, status: shop.status, updatedAt: shop.updatedAt,
  });
}

export function readManagedShop(input: unknown, deps: Dependencies = {}) {
  const parsed = id.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  return read(deps, async (userId, session) => {
    if (!await AccessGrant.exists({ ...exactSellerGrant(userId), scopeId: parsed.data }).session(session))
      throw new Denied("not_found");
    const shop = await projectGrantedShop(parsed.data, session);
    if (!shop) throw new Denied("not_found");
    return { shop };
  });
}

/** Bounded candidate cursor. Inaccessible/retired relationships are omitted.
 * A short or empty page can still have a next cursor. No total is inferred.
 */
async function projectGrantedShops(input: z.infer<typeof listInput>, userId: string, session: ClientSession) {
  const grants = await AccessGrant.find({
    ...exactSellerGrant(userId),
    ...(input.after ? { scopeId: { $gt: new Types.ObjectId(input.after) } } : {}),
  }).select({ _id: 0, scopeId: 1 }).sort({ scopeId: 1 }).limit(pageSize + 1)
    .maxTimeMS(2500).session(session).lean();
  const candidates = grants.slice(0, pageSize);
  const shops: z.output<typeof shopProjection>[] = [];
  for (const grant of candidates) {
    const shopId = id.parse(grant.scopeId?.toString());
    const shop = await projectGrantedShop(shopId, session);
    if (shop) shops.push(shop);
  }
  return {
    shops,
    nextCursor: grants.length > pageSize ? id.parse(candidates.at(-1)?.scopeId?.toString()) : null,
  };
}

export function listManagedShops(input: unknown = {}, deps: Dependencies = {}) {
  const parsed = listInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  return read(deps, (userId, session) => projectGrantedShops(parsed.data, userId, session));
}

/** One authorization and database snapshot for the seller workspace. */
export function readSellerManagementOverview(input: unknown = {}, deps: Dependencies = {}) {
  const parsed = listInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  return read(deps, async (userId, session) => ({
    ...await projectOwnedProfile(userId, session),
    ...await projectGrantedShops(parsed.data, userId, session),
  }));
}


const expectedTimestamp = z.string().refine(value => {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
});
const draftProfileInput = z.strictObject({
  profileId: id,
  expectedUpdatedAt: expectedTimestamp,
  displayName: name,
});
const description = z.string().max(2000).refine(value =>
  value === value.trim() && Array.from(value).every(char =>
    !/\p{Cc}/u.test(char) || char === "\n" || char === "\t" || char === "\r"));
const draftShopInput = z.strictObject({
  shopId: id,
  expectedUpdatedAt: expectedTimestamp,
  name,
  description,
});

async function write<T extends object>(deps: Dependencies, work: (userId: string, session: ClientSession) => Promise<T>): Promise<Result<T>> {
  try {
    const actor = parseSessionIdentity(await (deps.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repo = deps.repository ?? createSellerApplicationServiceRepository();
    await repo.connect();
    return await repo.runTransaction(async session => {
      if (!await fenceActiveSession(actor.userId, session, actor.sessionId)) throw new Denied("forbidden");
      return { ...await work(actor.userId, session), ok: true as const };
    });
  } catch (error) {
    return { ok: false, code: error instanceof Denied ? error.code : "unavailable" };
  }
}
function nextTimestamp(previous: Date): Date {
  const value = new Date(Math.max(Date.now(), previous.getTime() + 1));
  if (!Number.isFinite(value.getTime())) throw new Denied("unavailable");
  return value;
}
async function recordMetadataEdit(userId: string, targetType: "seller_profile" | "shop", targetId: string,
  changedFields: string[], session: ClientSession) {
  await AuditEvent.create([{
    actorType: "user", actorUserId: userId, action: targetType === "shop" ? "seller.shop.draft_edited" : "seller.profile.draft_edited",
    targetType, targetId, outcome: "success", requestId: randomUUID(), changedFields,
  }], { session });
}

/** Draft identity metadata only; published identity edits require separate moderation. */
export function editOwnedDraftSellerProfile(input: unknown, deps: Dependencies = {}) {
  const parsed = draftProfileInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return write(deps, async (userId, session) => {
    const owner = { _id: command.profileId, ownerUserId: userId,
      $expr: { $eq: ["$ownerUserId", new Types.ObjectId(userId)] } };
    const row = await SellerProfile.findOne(owner).session(session).lean();
    if (!row) throw new Denied("not_found");
    const current = profileProjection.parse({
      profileId: row._id.toString(), displayName: row.displayName, slug: row.slug, status: row.status, updatedAt: row.updatedAt,
    });
    if (current.status !== "draft" || current.updatedAt !== command.expectedUpdatedAt) throw new Denied("conflict");
    if (current.displayName === command.displayName) throw new Denied("conflict");
    const updatedAt = nextTimestamp(new Date(current.updatedAt));
    const updated = await SellerProfile.updateOne(
      { ...owner, status: "draft", updatedAt: new Date(current.updatedAt) },
      { $set: { displayName: command.displayName, updatedAt } },
      { session, timestamps: false, runValidators: true },
    );
    if (updated.modifiedCount !== 1) throw new Denied("conflict");
    await recordMetadataEdit(userId, "seller_profile", current.profileId, ["displayName", "updatedAt"], session);
    return { profile: { ...current, displayName: command.displayName, updatedAt: updatedAt.toISOString() } };
  });
}

/** Draft shop metadata only, requiring both actual parent ownership and exact active grant. */
export function editOwnedDraftShop(input: unknown, deps: Dependencies = {}) {
  const parsed = draftShopInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return write(deps, async (userId, session) => {
    if ((await fenceActiveGrant(userId, { role: "seller", scopeId: command.shopId }, session)).length !== 1)
      throw new Denied("not_found");
    const row = await Shop.findById(command.shopId).session(session).lean();
    if (!row) throw new Denied("not_found");
    const sellerId = id.safeParse(row.sellerId?.toString());
    if (!sellerId.success) throw new Denied("not_found");
    const parent = await SellerProfile.updateOne({
      _id: sellerId.data, ownerUserId: userId, status: "approved",
      $expr: { $and: [
        { $eq: ["$ownerUserId", new Types.ObjectId(userId)] },
        { $eq: ["$status", "approved"] },
      ] },
    }, { $set: { managementWriteToken: randomUUID() } }, { session, timestamps: false });
    if (parent.modifiedCount !== 1) throw new Denied("not_found");
    const current = shopProjection.parse({
      shopId: row._id.toString(), name: row.name, slug: row.slug, description: row.description, status: row.status, updatedAt: row.updatedAt,
    });
    if (current.status !== "draft" || current.updatedAt !== command.expectedUpdatedAt) throw new Denied("conflict");
    const changedFields = [
      ...(current.name !== command.name ? ["name"] : []),
      ...(current.description !== command.description ? ["description"] : []),
    ];
    if (changedFields.length === 0) throw new Denied("conflict");
    const updatedAt = nextTimestamp(new Date(current.updatedAt));
    const updated = await Shop.updateOne({
      _id: command.shopId, sellerId: sellerId.data, status: "draft", updatedAt: new Date(current.updatedAt),
    }, { $set: { name: command.name, description: command.description, updatedAt } },
    { session, timestamps: false, runValidators: true });
    if (updated.modifiedCount !== 1) throw new Denied("conflict");
    await recordMetadataEdit(userId, "shop", current.shopId, [...changedFields, "updatedAt"], session);
    return { shop: { ...current, name: command.name, description: command.description, updatedAt: updatedAt.toISOString() } };
  });
}


const createShopInput = z.strictObject({
  profileId: id,
  expectedProfileUpdatedAt: expectedTimestamp,
  name,
  slug,
  description,
});
const reviewShopInput = z.strictObject({
  shopId: id,
  expectedUpdatedAt: expectedTimestamp,
  transition: z.enum(["submit", "withdraw"]),
});
type CreateShopCommand = z.infer<typeof createShopInput>;
type ReviewShopCommand = z.infer<typeof reviewShopInput>;
type LifecycleDependencies = Dependencies & {
  // These are trusted server-side approval contracts, never request parameters.
  // No production implementation is wired. Implementations must read current
  // approved configuration in this transaction and be safe on transaction retry.
  authorizeShopCreation?: (command: Readonly<CreateShopCommand>, userId: string, session: ClientSession) =>
    Promise<{ maxShopRecords: number } | null>;
  authorizeShopReviewTransition?: (command: Readonly<ReviewShopCommand>, profileId: string, userId: string,
    session: ClientSession) => Promise<boolean>;
};

async function fenceOwnedApprovedSeller(profileId: string, userId: string, session: ClientSession, expectedUpdatedAt?: string) {
  const result = await SellerProfile.updateOne({
    _id: profileId, ownerUserId: userId, status: "approved",
    ...(expectedUpdatedAt === undefined ? {} : { updatedAt: new Date(expectedUpdatedAt) }),
    $expr: { $and: [
      { $eq: ["$ownerUserId", new Types.ObjectId(userId)] },
      { $eq: ["$status", "approved"] },
    ] },
  }, { $set: { managementWriteToken: randomUUID() } }, { session, timestamps: false });
  if (result.modifiedCount !== 1) throw new Denied("conflict");
}

async function recordShopLifecycle(userId: string, shopId: string, profileId: string,
  action: "seller.shop.draft_created" | "seller.shop.review_submitted" | "seller.shop.review_withdrawn",
  changedFields: string[], session: ClientSession) {
  await AuditEvent.create([{
    actorType: "user", actorUserId: userId, action, targetType: "shop", targetId: shopId,
    scopeType: "seller_profile", scopeId: profileId, outcome: "success", requestId: randomUUID(), changedFields,
  }], { session });
}

/** Internal, default-deny draft creation. Does not issue or imply shop access grants. */
export function createOwnedDraftShop(input: unknown, deps: LifecycleDependencies = {}) {
  const parsed = createShopInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return write(deps, async (userId, session) => {
    if (!deps.authorizeShopCreation) throw new Denied("forbidden");
    const parent = await SellerProfile.findOne({
      _id: command.profileId, ownerUserId: userId,
      $expr: { $eq: ["$ownerUserId", new Types.ObjectId(userId)] },
    }).select({ status: 1, updatedAt: 1 }).session(session).lean();
    if (!parent) throw new Denied("not_found");
    if (parent.status !== "approved" || !(parent.updatedAt instanceof Date) ||
        parent.updatedAt.toISOString() !== command.expectedProfileUpdatedAt) throw new Denied("conflict");
    // All governed creates serialize on the same parent before counting quota.
    await fenceOwnedApprovedSeller(command.profileId, userId, session, command.expectedProfileUpdatedAt);
    const decision = await deps.authorizeShopCreation(Object.freeze({ ...command }), userId, session);
    if (!decision || !Number.isSafeInteger(decision.maxShopRecords) || decision.maxShopRecords < 1)
      throw new Denied("forbidden");
    const existing = await Shop.countDocuments({ sellerId: command.profileId }).maxTimeMS(2500).session(session);
    if (existing >= decision.maxShopRecords) throw new Denied("conflict");
    let shop;
    try {
      [shop] = await Shop.create([{
        sellerId: command.profileId, name: command.name, slug: command.slug, description: command.description,
        status: "draft",
      }], { session });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000)
        throw new Denied("conflict");
      throw error;
    }
    const projection = shopProjection.parse({
      shopId: shop._id.toString(), name: shop.name, slug: shop.slug, description: shop.description,
      status: shop.status, updatedAt: shop.updatedAt,
    });
    await recordShopLifecycle(userId, projection.shopId, command.profileId, "seller.shop.draft_created",
      ["sellerId", "name", "slug", "description", "status"], session);
    return { shop: projection };
  });
}

/** Request review or withdraw an unapproved request. Neither operation publishes a shop. */
export function transitionOwnedShopReview(input: unknown, deps: LifecycleDependencies = {}) {
  const parsed = reviewShopInput.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return write(deps, async (userId, session) => {
    if (!deps.authorizeShopReviewTransition) throw new Denied("forbidden");
    if ((await fenceActiveGrant(userId, { role: "seller", scopeId: command.shopId }, session)).length !== 1)
      throw new Denied("not_found");
    const row = await Shop.findById(command.shopId).session(session).lean();
    if (!row) throw new Denied("not_found");
    const parentId = id.safeParse(row.sellerId?.toString());
    if (!parentId.success) throw new Denied("not_found");
    const parent = await SellerProfile.exists({
      _id: parentId.data, ownerUserId: userId,
      $expr: { $and: [
        { $eq: ["$ownerUserId", new Types.ObjectId(userId)] },
        { $eq: ["$status", "approved"] },
      ] },
    }).session(session);
    if (!parent) throw new Denied("not_found");
    await fenceOwnedApprovedSeller(parentId.data, userId, session);
    const current = shopProjection.parse({
      shopId: row._id.toString(), name: row.name, slug: row.slug, description: row.description,
      status: row.status, updatedAt: row.updatedAt,
    });
    const from = command.transition === "submit" ? "draft" : "pendingReview";
    const to = command.transition === "submit" ? "pendingReview" : "draft";
    if (current.status !== from || current.updatedAt !== command.expectedUpdatedAt) throw new Denied("conflict");
    if (await deps.authorizeShopReviewTransition(Object.freeze({ ...command }), parentId.data, userId, session) !== true)
      throw new Denied("forbidden");
    const updatedAt = nextTimestamp(new Date(current.updatedAt));
    const changed = await Shop.updateOne({
      _id: current.shopId, sellerId: parentId.data, status: from, updatedAt: new Date(current.updatedAt),
    }, { $set: { status: to, updatedAt } }, { session, timestamps: false, runValidators: true });
    if (changed.modifiedCount !== 1) throw new Denied("conflict");
    await recordShopLifecycle(userId, current.shopId, parentId.data,
      command.transition === "submit" ? "seller.shop.review_submitted" : "seller.shop.review_withdrawn",
      ["status", "updatedAt"], session);
    return { shop: { ...current, status: to, updatedAt: updatedAt.toISOString() } };
  });
}
