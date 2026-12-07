import express from "express";
import {
  adminLogin,
  verifyAdminLogin,
  adminLogout,
  invalidateAdminSessions,
} from "../controller/authController.js";
import adminAuth from "../middleware/adminAuth.js";
import { clientInfo } from "../middleware/clientInfo.js";

const router = express.Router();

router.post("/login", clientInfo, adminLogin);
router.get("/verify", adminAuth, verifyAdminLogin);
router.post("/logout", adminLogout);
router.post("/invalidate-sessions", adminAuth, invalidateAdminSessions);

export default router;
