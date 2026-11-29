import "./config/env.js";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import productRoutes, { adminProductRouter } from "./routes/product.routes.js";
import { adminOrders } from "./routes/order.routes.js";
import { categories } from "./routes/category.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { createPaymentHandler } from "../server.mjs";
import prisma from "./config/prisma.js";

const app = express();
const allowed = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.STOREFRONT_ORIGINS ?? "").split(",").map((value) => value.trim()).filter(Boolean),
  process.env.CLIENT_URL,
]);

app.disable("x-powered-by");
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowed.has(origin)),
  allowedHeaders: ["Content-Type", "Authorization"],
}));
const payments = createPaymentHandler();
app.use((req, res, next) => {
  if (req.path.startsWith("/api/payments/") && req.method !== "OPTIONS") return payments(req, res);
  next();
});
app.use(express.json({ limit: "1mb" }));
app.get(["/health", "/api/health"], async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categories);
app.use("/api/admin/products", adminProductRouter);
app.use("/api/admin/orders", adminOrders);
app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }));
app.use(errorHandler);
export default app;
