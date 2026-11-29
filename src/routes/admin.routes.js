import { Router } from "express";
import * as ctrl from "../controllers/admin.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { createUserSchema, createStoreSchema } from "../validators/admin.validators.js";

const router = Router();

// everything under /api/admin is admin-only
router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", ctrl.dashboard);

router.get("/users", ctrl.listUsers);
router.post("/users", validate(createUserSchema), ctrl.createUser);
router.get("/users/:id", ctrl.getUser);

router.get("/stores", ctrl.listStores);
router.post("/stores", validate(createStoreSchema), ctrl.createStore);

export default router;