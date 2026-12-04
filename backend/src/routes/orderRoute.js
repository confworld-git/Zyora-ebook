import express from "express";
import { createOrder, verifyPayment } from "../controller/orderController.js";
import { downloadEbook } from "../controller/downloadController.js";

const router = express.Router();

router.post("/", createOrder);
router.post("/verify", verifyPayment);
router.get("/download/:token/:index", downloadEbook);

export default router;
