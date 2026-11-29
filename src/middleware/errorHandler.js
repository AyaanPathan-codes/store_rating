import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // malformed JSON body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }

  // Prisma unique constraint (e.g. two signups with the same email at the same instant)
  if (err.code === "P2002") {
    return res.status(409).json({ message: "That value is already in use" });
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong on our side" });
};