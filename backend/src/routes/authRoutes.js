import express from "express";
import {
  getAdminSession,
  loginAdmin,
  logoutAdmin,
} from "../controller/authController.js";
import { requireAdmin, requireTrustedOrigin } from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/login", requireTrustedOrigin, loginAdmin);
router.get("/session", requireAdmin, getAdminSession);
router.post("/logout", requireTrustedOrigin, requireAdmin, logoutAdmin);

export default router;
