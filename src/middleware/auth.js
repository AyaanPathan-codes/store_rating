import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { config } from "../config/index.js";
import { AppError } from "../utils/AppError.js";

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError("Please log in to continue", 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError("Session expired or invalid, please log in again", 401);
  }

  // hit the DB so a deleted user's old token stops working
  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) throw new AppError("User no longer exists", 401);

  req.user = user;
  next();
};

// usage: router.get("/x", authenticate, authorize("ADMIN"), handler)
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError("You do not have access to this resource", 403);
    }
    next();
  };