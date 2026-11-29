import { Router } from "express";
import prisma from "../config/prisma.js";
import { retryStock } from "../config/payment-store.mjs";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

export const adminOrders = Router();
adminOrders.use(authenticate, requireAdmin);
adminOrders.get("/", async (req, res, next) => {
  try {
    res.set("Cache-Control", "no-store");
    const status = req.query.status;
    const pageSize = 25;
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const where = status === "pending" ? { payment_id: null }
      : status === "stock_issue" ? { inventoryIssue: true }
      : status === "fulfilled" ? { fulfilledAt: { not: null } }
      : status === "new" ? { payment_id: { not: null }, fulfilledAt: null } : {};
    const [orders, count] = await prisma.$transaction([
      prisma.order.findMany({
        where, orderBy: [{ created_at: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize,
        select: { id: true, customer: true, items: true, amount: true, shipping: true, payment_id: true, mode: true, inventoryIssue: true, created_at: true, fulfilledAt: true },
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ data: orders, count, pageSize });
  } catch (error) { next(error); }
});
adminOrders.patch("/:id/retry-stock", async (req, res, next) => {
  try {
    if (!await retryStock(req.params.id)) return res.status(409).json({ message: "The order is already allocated or still has insufficient stock." });
    res.json({ success: true });
  } catch (error) { next(error); }
});
adminOrders.patch("/:id/fulfil", async (req, res, next) => {
  try {
    const result = await prisma.order.updateMany({
      where: { id: req.params.id, payment_id: { not: null }, fulfilledAt: null, inventoryIssue: false, mode: "live" },
      data: { fulfilledAt: new Date() },
    });
    if (!result.count) return res.status(409).json({ message: "This order is already fulfilled or needs a payment or stock review." });
    res.json({ success: true });
  } catch (error) { next(error); }
});
