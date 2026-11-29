import { z } from "zod";

// the same rules from the assignment, reused by signup and the admin "add user" form
export const nameField = z
  .string()
  .trim()
  .min(20, "Name must be at least 20 characters")
  .max(60, "Name must be at most 60 characters");

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(255, "Email is too long")
  .email("Enter a valid email address");

export const addressField = z
  .string()
  .trim()
  .min(1, "Address is required")
  .max(400, "Address must be at most 400 characters");

export const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(16, "Password must be at most 16 characters")
  .regex(/[A-Z]/, "Password needs at least one uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Password needs at least one special character");


  
// ---- helpers for query strings / params (added in 2b) ----

// the frontend will send empty strings for blank filter boxes, treat those as "not provided"
export const emptyToUndefined = (schema) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema);

export const searchText = emptyToUndefined(z.string().trim().max(400).optional());

export const orderField = emptyToUndefined(z.enum(["asc", "desc"]).default("asc"));

export const idParam = z.object({
  id: z.coerce.number().int().positive("Invalid id"),
});