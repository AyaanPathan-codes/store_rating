import { Router } from "express";
import * as ctrl from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.js";
import { signupSchema, loginSchema, updatePasswordSchema } from "../validators/auth.validators.js";

const router = Router();

router.post("/signup", validate(signupSchema), ctrl.signup);
router.post("/login", validate(loginSchema), ctrl.login);
router.get("/me", authenticate, ctrl.me);
router.put("/password", authenticate, validate(updatePasswordSchema), ctrl.updatePassword);

export default router;