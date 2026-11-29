import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalogue } from "./CatalogueContext";
import type { Product } from "../types/product";
import { getMrp, MAX_LINE_QUANTITY, unitPriceFor } from "../utils/pricing";

type StoredItem = { productId: string; variant?: string; quantity: number };
export type CartLine = StoredItem & { key: string; product: Product; unitPrice: number; mrp: number; lineTotal: number };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
  stockIssues: string[];
  unavailableCount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, quantity?: number, variant?: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  removePurchased: (purchased: Array<{ productId: string; variant: string; quantity: number }>) => void;
};

const STORAGE_KEY = "druaa-cart";
const CartContext = createContext<CartContextValue | null>(null);
const lineKey = (productId: string, variant?: string) => (variant ? `${productId}::${variant}` : productId);

const loadItems = (): StoredItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    const restored = new Map<string, StoredItem>();
    for (const item of parsed) {
      if (typeof item?.productId !== "string" || !Number.isSafeInteger(item.quantity) || item.quantity < 1) continue;
      const variant = typeof item.variant === "string" ? item.variant : undefined;
      const key = lineKey(item.productId, variant);
      const quantity = Math.min(MAX_LINE_QUANTITY, (restored.get(key)?.quantity ?? 0) + item.quantity);
      restored.set(key, { productId: item.productId, variant, quantity });
    }
    return [...restored.values()];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalogue();
  const [items, setItems] = useState<StoredItem[]>(loadItems);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage unavailable (private mode); the cart still works for this visit
    }
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const available = items.flatMap((item) => {
      const product = products.find((p) => p.id === item.productId);
      const mrp = product && getMrp(product);
      if (!product || mrp === undefined || (product.variants?.length ? !product.variants.includes(item.variant ?? "") : Boolean(item.variant))) return [];
      return [{ ...item, key: lineKey(item.productId, item.variant), product, mrp }];
    });
    const totals = new Map<string, number>();
    for (const item of available) totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
    const stockIssues = new Set<string>();
    const lines = available.map((item) => {
      const quantity = totals.get(item.productId) ?? item.quantity;
      if (item.product.stock !== undefined && item.product.stock < quantity) {
        stockIssues.add(`${item.product.name}: ${item.product.stock} available, ${quantity} in your cart.`);
      }
      const unitPaise = Math.round(unitPriceFor(item.product, quantity) * 100);
      return { ...item, unitPrice: unitPaise / 100, lineTotal: unitPaise * item.quantity / 100 };
    });

    return {
      lines,
      stockIssues: [...stockIssues],
      unavailableCount: items.length - available.length,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
      savings: lines.reduce((sum, line) => sum + (line.mrp - line.unitPrice) * line.quantity, 0),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem: (productId, quantity = 1, variant) => {
        setItems((current) => {
          const existing = current.find((item) => lineKey(item.productId, item.variant) === lineKey(productId, variant));
          if (existing) return current.map((item) => (item === existing ? { ...item, quantity: Math.min(MAX_LINE_QUANTITY, item.quantity + quantity) } : item));
          return [...current, { productId, variant, quantity }];
        });
        setIsOpen(true);
      },
      setQuantity: (key, quantity) =>
        setItems((current) =>
          quantity < 1
            ? current.filter((item) => lineKey(item.productId, item.variant) !== key)
            : current.map((item) => (lineKey(item.productId, item.variant) === key ? { ...item, quantity: Math.min(MAX_LINE_QUANTITY, quantity) } : item)),
        ),
      removeItem: (key) => setItems((current) => current.filter((item) => lineKey(item.productId, item.variant) !== key)),
      removePurchased: (purchased) => setItems((current) => current.flatMap((item) => {
        const paid = purchased.find((line) => line.productId === item.productId && line.variant === (item.variant ?? ""));
        const quantity = item.quantity - (paid?.quantity ?? 0);
        return quantity > 0 ? [{ ...item, quantity }] : [];
      })),
    };
  }, [items, isOpen, products]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
