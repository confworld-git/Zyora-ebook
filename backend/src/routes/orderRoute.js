import express from "express";
import {
  createOrder,
  verifyPayment,
  getOrderData,
} from "../controller/orderController.js";
import { downloadEbook } from "../controller/downloadController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/", createOrder);
router.get("/", requireAdmin, getOrderData);
router.post("/verify", verifyPayment);
router.get("/download/:token/:index", downloadEbook);

export default router;
