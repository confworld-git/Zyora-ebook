import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "node:url";

import connectDB from "./config/db.js";
import contactRoutes from "./routes/contactRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoute from "./routes/orderRoute.js"
import authRoutes from "./routes/authRoutes.js";
import { getClientOrigin, validateAuthConfig } from "./config/auth.js";

// Initialize Express
const app = express();
const clientOrigin = getClientOrigin();
const coverUploadsDirectory = fileURLToPath(
  new URL("../uploads/covers", import.meta.url),
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  }),
);
app.disable("x-powered-by");
app.use(
  "/uploads/covers",
  express.static(coverUploadsDirectory, {
    dotfiles: "deny",
    index: false,
    setHeaders: (response) =>
      response.setHeader("X-Content-Type-Options", "nosniff"),
  }),
);

// Default route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MERN Backend API is running!",
  });
});

app.use("/api/contact", contactRoutes);
app.use("/api/products", productRoutes);
app.use("/api/order", orderRoute);
app.use("/api/auth", authRoutes);

// Connect database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    validateAuthConfig();
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
