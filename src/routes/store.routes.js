import { Router } from "express";
import * as ctrl from "../controllers/store.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { ratingSchema } from "../validators/store.validators.js";

const router = Router();

router.use(authenticate, authorize("USER"));

router.get("/", ctrl.list);
router.put("/:id/rating", validate(ratingSchema), ctrl.rate);

export default router;