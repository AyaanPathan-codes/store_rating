import { prisma } from "../lib/prisma.js";
import { round1 } from "../utils/rating.js";

export async function getAdminStats() {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  return { totalUsers, totalStores, totalRatings };
}

const raterSort = {
  name: (o) => ({ user: { name: o } }),
  email: (o) => ({ user: { email: o } }),
  rating: (o) => ({ rating: o }),
  date: (o) => ({ updatedAt: o }),
};

export async function getOwnerDashboard(ownerId, { sortBy, order }) {
  const store = await prisma.store.findUnique({
    where: { ownerId },
    select: { id: true, name: true, email: true, address: true },
  });

  // an owner account can exist before the admin links a store to it
  if (!store) return { store: null, averageRating: null, totalRatings: 0, ratings: [] };

  const [ratings, agg] = await Promise.all([
    prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy: raterSort[sortBy](order),
      select: {
        rating: true,
        updatedAt: true,
        user: { select: { id: true, name: true, email: true, address: true } },
      },
    }),
    prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  return {
    store,
    averageRating: round1(agg._avg.rating),
    totalRatings: agg._count.rating,
    ratings: ratings.map((r) => ({ user: r.user, rating: r.rating, ratedAt: r.updatedAt })),
  };
}