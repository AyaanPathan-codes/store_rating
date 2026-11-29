import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { round1 } from "../utils/rating.js";

// One method for both "submit" and "modify": the (user, store) pair is unique,
// so upsert creates the first rating and updates it afterwards.
export async function upsertRating(userId, storeId, rating) {
  const store = await prisma.store.findUnique({ where: { id: storeId }, select: { id: true } });
  if (!store) throw new AppError("Store not found", 404);

  await prisma.rating.upsert({
    where: { userId_storeId: { userId, storeId } },
    update: { rating },
    create: { userId, storeId, rating },
  });

  const agg = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return {
    storeId,
    myRating: rating,
    avgRating: round1(agg._avg.rating),
    totalRatings: agg._count.rating,
  };
}