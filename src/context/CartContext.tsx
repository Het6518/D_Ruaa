import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products } from "../data/products";
import type { Product } from "../types/product";
import { getMrp, unitPriceFor } from "../utils/pricing";

type StoredItem = { productId: string; variant?: string; quantity: number };
export type CartLine = StoredItem & { key: string; product: Product; unitPrice: number; mrp: number; lineTotal: number };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  savings: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, quantity?: number, variant?: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "druaa-cart";
const CartContext = createContext<CartContextValue | null>(null);
const lineKey = (productId: string, variant?: string) => (variant ? `${productId}::${variant}` : productId);

const loadItems = (): StoredItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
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
    // Bulk tiers apply to the total quantity of a product, so mixed blends of car fragrances still count together.
    const totals = new Map<string, number>();
    for (const item of items) totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);

    const lines = items.flatMap((item) => {
      const product = products.find((p) => p.id === item.productId);
      const mrp = product && getMrp(product);
      if (!product || mrp === undefined) return [];
      const unitPrice = unitPriceFor(product, totals.get(item.productId) ?? item.quantity);
      return [{ ...item, key: lineKey(item.productId, item.variant), product, unitPrice, mrp, lineTotal: unitPrice * item.quantity }];
    });

    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
      savings: lines.reduce((sum, line) => sum + (line.mrp - line.unitPrice) * line.quantity, 0),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem: (productId, quantity = 1, variant) => {
        setItems((current) => {
          const existing = current.find((item) => lineKey(item.productId, item.variant) === lineKey(productId, variant));
          if (existing) return current.map((item) => (item === existing ? { ...item, quantity: item.quantity + quantity } : item));
          return [...current, { productId, variant, quantity }];
        });
        setIsOpen(true);
      },
      setQuantity: (key, quantity) =>
        setItems((current) =>
          quantity < 1
            ? current.filter((item) => lineKey(item.productId, item.variant) !== key)
            : current.map((item) => (lineKey(item.productId, item.variant) === key ? { ...item, quantity } : item)),
        ),
      removeItem: (key) => setItems((current) => current.filter((item) => lineKey(item.productId, item.variant) !== key)),
      clearCart: () => setItems([]),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
