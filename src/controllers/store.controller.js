import * as storeService from "../services/store.service.js";
import * as ratingService from "../services/rating.service.js";
import { storeListQuery } from "../validators/store.validators.js";
import { idParam } from "../validators/common.js";

// normal users: every store + the rating *they* gave
export const list = async (req, res) => {
  const query = storeListQuery.parse(req.query);
  res.json({ stores: await storeService.listStores(query, req.user.id) });
};

export const rate = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await ratingService.upsertRating(req.user.id, id, req.body.rating));
};