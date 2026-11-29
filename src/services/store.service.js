import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { round1 } from "../utils/rating.js";

// Shared by the admin store list and the normal-user store list.
// Pass userId to also get that user's own rating for every store.
export async function listStores({ name, email, address, sortBy, order }, userId) {
  const where = {
    ...(name && { name: { contains: name } }),
    ...(email && { email: { contains: email } }),
    ...(address && { address: { contains: address } }),
  };

  // rating is calculated, so the DB can't sort by it - we sort after merging (below)
  const orderBy = sortBy === "rating" ? { name: "asc" } : { [sortBy]: order };

  const stores = await prisma.store.findMany({
    where,
    orderBy,
    select: { id: true, name: true, email: true, address: true },
  });
  if (stores.length === 0) return [];

  const ids = stores.map((s) => s.id);

  const stats = await prisma.rating.groupBy({
    by: ["storeId"],
    where: { storeId: { in: ids } },
    _avg: { rating: true },
    _count: { rating: true },
  });
  const statsByStore = new Map(stats.map((s) => [s.storeId, s]));

  let myRatings = new Map();
  if (userId) {
    const rows = await prisma.rating.findMany({
      where: { userId, storeId: { in: ids } },
      select: { storeId: true, rating: true },
    });
    myRatings = new Map(rows.map((r) => [r.storeId, r.rating]));
  }

  const result = stores.map((s) => {
    const st = statsByStore.get(s.id);
    return {
      ...s,
      avgRating: round1(st?._avg.rating),
      totalRatings: st?._count.rating ?? 0,
      ...(userId && { myRating: myRatings.get(s.id) ?? null }),
    };
  });

  if (sortBy === "rating") {
    const dir = order === "asc" ? 1 : -1;
    result.sort((a, b) => {
      if (a.avgRating === b.avgRating) return 0;
      if (a.avgRating === null) return 1; // unrated stores always at the bottom
      if (b.avgRating === null) return -1;
      return (a.avgRating - b.avgRating) * dir;
    });
  }

  return result;
}

export async function createStore({ name, email, address, ownerId }) {
  const emailTaken = await prisma.store.findUnique({ where: { email } });
  if (emailTaken) throw new AppError("A store with this email already exists", 409);

  if (ownerId) {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { role: true, ownedStore: { select: { id: true } } },
    });
    if (!owner || owner.role !== "OWNER") {
      throw new AppError("Selected user is not a store owner", 400);
    }
    if (owner.ownedStore) {
      throw new AppError("This owner already has a store", 409);
    }
  }

  return prisma.store.create({
    data: { name, email, address, ownerId: ownerId ?? null },
    select: { id: true, name: true, email: true, address: true, ownerId: true },
  });
}