import Checkout from "../models/order.js";
import razorpay from "../config/razorpay.js";
import crypto from "node:crypto";
import { generateDownloadLinks } from "../utils/download.js";
import {
  sendOrderAdminAlert,
  sendOrderEmail,
} from "../utils/sendOrderEmail.js";

const createPaymentReceipt = (order, message) => ({
  success: true,
  message,
  orderID: order.orderID,
  paymentId: order.paymentId || null,
  order: {
    orderID: order.orderID,
    subtotal: order.subtotal,
    totalItems: order.totalItems,
    currency: "USD",
    items: order.items.map(({ title, quantity }) => ({ title, quantity })),
  },
});

export const createOrder = async (req, res) => {
  try {
    const orderData = req.body;
    console.log(orderData);
    const amount = Math.round(Number(orderData.subtotal) * 100);

    const orderID = orderData.orderID;

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "USD",
      receipt: orderID,
    });

    const data = await Checkout.create({
      ...orderData,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been submitted successfully!",
      razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
      req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment details",
      });
    }

    const order = await Checkout.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.json(createPaymentReceipt(order, "Payment already verified"));
    }

    // Generate payment signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(generatedSignature, "hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    // Verify signature
    if (
      signatureBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Fetch payment from Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.subtotal * 100) ||
      payment.currency !== "USD"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or amount mismatch",
      });
    }

    // Update order
    order.paymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    order.orderStatus = "completed";

    await order.save();

    sendOrderAdminAlert(order).catch((emailError) => {
      console.error("Order Admin Alert Error:", emailError);
    });

    const downloads = await generateDownloadLinks(order);

    sendOrderEmail(order, downloads).catch((emailError) => {
      console.error("Order Email Error:", emailError);
    });

    return res.json({
      ...createPaymentReceipt(order, "Payment verified successfully"),
      paymentId: razorpay_payment_id,
      downloads,
      email: order.email,
    });
  } catch (error) {
    console.error("Payment Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

export const getOrderData = async (req, res) => {
  try {
    const orderData = await Checkout.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orderData,
    });
  } catch (error) {
    console.error("Get Order Data Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order data",
    });
  }
};
