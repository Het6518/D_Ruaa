import { Prisma } from "@prisma/client";
import prisma from "./prisma.js";

async function allocateStock(tx, items) {
  const needed = new Map();
  for (const item of items) needed.set(item.productId, (needed.get(item.productId) ?? 0) + item.quantity);
  if (!needed.size) return false;
  const products = await tx.$queryRaw`SELECT id, stock FROM "Product" WHERE id IN (${Prisma.join([...needed.keys()])}) ORDER BY id FOR UPDATE`;
  if (products.length !== needed.size || products.some(({ id, stock }) => stock < needed.get(id))) return false;
  for (const { id } of products) {
    await tx.product.update({ where: { id }, data: { stock: { decrement: needed.get(id) } } });
  }
  return true;
}

export const paymentStore = {
  products: (ids) => prisma.product.findMany({ where: { id: { in: ids }, isActive: true } }),
  lookup: (id) => prisma.order.findUnique({ where: { id } }),
  byGateway: (gateway_id) => prisma.order.findUnique({ where: { gateway_id } }),
  async create(data) {
    try {
      return await prisma.order.create({ data });
    } catch (error) {
      if (error.code !== "P2002") throw error;
      const existing = await this.lookup(data.id);
      if (!existing) throw error;
      return existing;
    }
  },
  capture: (order, paymentId) => prisma.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id: order.id, payment_id: null },
      data: { payment_id: paymentId },
    });
    if (claimed.count && order.mode === "live" && !await allocateStock(tx, order.items)) {
      await tx.order.update({ where: { id: order.id }, data: { inventoryIssue: true } });
    }
    return tx.order.findUniqueOrThrow({ where: { id: order.id } });
  }),
};

export function retryStock(id) {
  return prisma.$transaction(async (tx) => {
    const [order] = await tx.$queryRaw`SELECT items FROM "Order" WHERE id = ${id} AND "inventoryIssue" = true AND payment_id IS NOT NULL FOR UPDATE`;
    if (!order || !await allocateStock(tx, order.items)) return false;
    await tx.order.update({ where: { id }, data: { inventoryIssue: false } });
    return true;
  });
}
