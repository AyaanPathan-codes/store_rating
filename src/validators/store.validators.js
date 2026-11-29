import { z } from "zod";
import { searchText, orderField, emptyToUndefined } from "./common.js";

// used by both the admin store list and the normal-user store list
export const storeListQuery = z.object({
  name: searchText,
  email: searchText,
  address: searchText,
  sortBy: emptyToUndefined(z.enum(["name", "email", "address", "rating"]).default("name")),
  order: orderField,
});

export const ratingSchema = z.object({
  rating: z.coerce
    .number("Rating must be a number")
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
});