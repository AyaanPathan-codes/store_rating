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
  sortBy: emptyToUndefined(z.enum(["name", "email", "address", "role"]).default("name")),
  order: orderField,
});