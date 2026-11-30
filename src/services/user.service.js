import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";
import { config } from "../config/index.js";
import { AppError } from "../utils/AppError.js";
import { round1 } from "../utils/rating.js";

export async function createUser({ name, email, address, password, role }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError("A user with this email already exists", 409);

  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  return prisma.user.create({
    data: { name, email, address, passwordHash, role },
    select: { id: true, name: true, email: true, address: true, role: true },
  });
}

export async function listUsers({ name, email, address, role, unassigned, sortBy, order }) {
  const where = {
    ...(name && { name: { contains: name } }),
    ...(email && { email: { contains: email } }),
    ...(address && { address: { contains: address } }),
    ...(role && { role }),
    ...(unassigned && { role: "OWNER", ownedStore: { is: null } }),
  };
  // ...the findMany below stays exactly as it was

  return prisma.user.findMany({
    where,
    orderBy: { [sortBy]: order },
    select: { id: true, name: true, email: true, address: true, role: true },
  });
}

export async function getUserDetails(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      ownedStore: { select: { id: true, name: true } },
    },
  });
  if (!user) throw new AppError("User not found", 404);

  const { ownedStore, ...details } = user;
  if (user.role !== "OWNER") return details;

  // owners also get their store's average rating
  let rating = null;
  if (ownedStore) {
    const agg = await prisma.rating.aggregate({
      where: { storeId: ownedStore.id },
      _avg: { rating: true },
    });
    rating = round1(agg._avg.rating);
  }
  return { ...details, store: ownedStore, rating };
}