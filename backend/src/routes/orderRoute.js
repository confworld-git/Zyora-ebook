import express from "express";
import {
  createOrder,
  verifyPayment,
  getOrderData,
} from "../controller/orderController.js";
import { downloadEbook } from "../controller/downloadController.js";

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrderData);
router.post("/verify", verifyPayment);
router.get("/download/:token/:index", downloadEbook);

export default router;
