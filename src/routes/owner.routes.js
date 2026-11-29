import { Router } from "express";
import * as ctrl from "../controllers/owner.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("OWNER"));

router.get("/dashboard", ctrl.dashboard);

export default router;