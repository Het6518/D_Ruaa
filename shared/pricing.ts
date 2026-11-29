import type { Product } from "./product";

export const MAX_LINE_QUANTITY = 999;

export type PriceTier = { minQty: number; price: number };

const rupees = (text: string) => Number(text.replace(/^Rs\.?/, "").replace(/[^\d.]/g, ""));

// Prices live in the sizes list as text ("MRP Rs. 250", "Bulk 20-50 qty Rs. 238", "Bulk above 50 qty Rs. 213").
// Turn them into tiers sorted by minimum quantity; products without an MRP are "price on request".
export const getPriceTiers = (product: Product): PriceTier[] => {
  const tiers: PriceTier[] = [];
  for (const entry of product.sizes ?? []) {
    const mrp = entry.match(/^MRP\s+(Rs\..*)$/);
    const range = entry.match(/^Bulk\s+(\d+)-\d+\s+qty\s+(Rs\..*)$/);
    const above = entry.match(/^Bulk above\s+(\d+)\s+qty\s+(Rs\..*)$/);
    if (mrp) tiers.push({ minQty: 1, price: rupees(mrp[1]) });
    else if (range) tiers.push({ minQty: Number(range[1]), price: rupees(range[2]) });
    else if (above) tiers.push({ minQty: Number(above[1]) + 1, price: rupees(above[2]) });
  }
  if (typeof product.price === "number") {
    const index = tiers.findIndex((tier) => tier.minQty === 1);
    if (index >= 0) tiers.splice(index, 1);
    if (product.price > 0) tiers.push({ minQty: 1, price: product.price });
  }
  return tiers.sort((a, b) => a.minQty - b.minQty);
};

export const getMrp = (product: Product) => getPriceTiers(product).find((tier) => tier.minQty === 1 && Number.isFinite(tier.price) && tier.price > 0)?.price;
export const isPurchasable = (product: Product) => getMrp(product) !== undefined;

export const unitPriceFor = (product: Product, quantity: number) => {
  const tiers = getPriceTiers(product);
  let price = tiers[0]?.price ?? 0;
  for (const tier of tiers) if (quantity >= tier.minQty) price = tier.price;
  return price;
};

export const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
