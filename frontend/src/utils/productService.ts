import type { Product } from "../types/product";
import { formatINR, getMrp as getUnitPrice } from "./pricing";

export function getRelatedProducts(products: Product[], product: Product, limit = 4) {
  const score = (item: Product) => Number(item.category === product.category) + Number(item.fragranceFamily === product.fragranceFamily);
  return products.filter((item) => item.id !== product.id).sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export const categoryLabel = (product: Product) => product.categoryName ?? (product.category === "fragrance" ? "Fragrance" : product.category === "candle" ? "Scented Candle" : product.category);
export const getMrp = (product: Product) => {
  const price = getUnitPrice(product);
  return price === undefined ? undefined : formatINR(price);
};
