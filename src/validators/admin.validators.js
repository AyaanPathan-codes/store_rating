import { z } from "zod";
import {
  nameField,
  emailField,
  addressField,
  passwordField,
  searchText,
  orderField,
  emptyToUndefined,
} from "./common.js";

export const createUserSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  password: passwordField,
  role: z.enum(["ADMIN", "USER", "OWNER"]).default("USER"),
});

export const createStoreSchema = z.object({
  name: z.string().trim().min(1, "Store name is required").max(100, "Store name must be at most 100 characters"),
  email: emailField,
  address: addressField,
  // optional: a store can be created first and given an owner later
  ownerId: z.coerce.number().int().positive().nullish(),
});

export const listUsersQuery = z.object({
  name: searchText,
  email: searchText,
  address: searchText,
  role: emptyToUndefined(z.enum(["ADMIN", "USER", "OWNER"]).optional()),
  // ?unassigned=true -> only store owners that don't have a store yet (used by the "add store" form)
  unassigned: emptyToUndefined(z.enum(["true", "false"]).optional().transform((v) => v === "true")),
  sortBy: emptyToUndefined(z.enum(["name", "email", "address", "role"]).default("name")),
  order: orderField,
});