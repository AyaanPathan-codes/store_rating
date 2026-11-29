import { Router } from "express";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import storeRoutes from "./store.routes.js";
import ownerRoutes from "./owner.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/stores", storeRoutes);
router.use("/owner", ownerRoutes);

export default router;