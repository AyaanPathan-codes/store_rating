import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { config } from "../config/index.js";
import { AppError } from "../utils/AppError.js";

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  address: u.address,
  role: u.role,
});

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

export async function signup({ name, email, address, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError("An account with this email already exists", 409);

  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  // public signup is always a normal user, role is never taken from the request
  const user = await prisma.user.create({
    data: { name, email, address, passwordHash, role: "USER" },
  });

  return { token: signToken(user), user: publicUser(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  // same message for "no such email" and "wrong password" so we don't leak which emails exist
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new AppError("Invalid email or password", 401);

  return { token: signToken(user), user: publicUser(user) };
}

export async function updatePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new AppError("Current password is incorrect", 400);

  if (currentPassword === newPassword) {
    throw new AppError("New password must be different from the current one", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

export async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return publicUser(user);
}