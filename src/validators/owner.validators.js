import { z } from "zod";
import { emptyToUndefined } from "./common.js";

export const ratersQuery = z.object({
  sortBy: emptyToUndefined(z.enum(["name", "email", "rating", "date"]).default("date")),
  order: emptyToUndefined(z.enum(["asc", "desc"]).default("desc")),
});