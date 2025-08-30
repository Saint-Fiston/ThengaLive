import { Router } from "express";
import {
  register,
  login,
  verifyEmail,
  refreshToken,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/verify-email/:token", verifyEmail);
router.post("/refresh", refreshToken);

export default router;
