import { ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/pricing";
import { QuantityStepper } from "./QuantityStepper";

export function CartDrawer() {
  const { lines, count, subtotal, savings, isOpen, closeCart, setQuantity, removeItem } = useCart();
  const { pathname } = useLocation();

  useEffect(() => closeCart(), [pathname]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <div className={`fixed inset-0 z-[70] ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`} onClick={closeCart} />
      <aside className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-soft transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`} role="dialog" aria-label="Shopping cart">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-3xl font-semibold">Your Cart <span className="text-lg text-muted">({count})</span></h2>
          <button onClick={closeCart} className="rounded-full border border-border p-2 transition hover:border-clay" aria-label="Close cart"><X size={18} /></button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={40} className="text-clay" strokeWidth={1.4} />
            <p className="mt-5 font-display text-3xl">Your cart is empty</p>
            <p className="mt-2 text-sm text-muted">Explore our fragrances and candles to find something you love.</p>
            <Link to="/catalogue" className="mt-8 bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa">Explore Collection</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-4 py-5">
                  <Link to={`/product/${line.product.slug}`} className="shrink-0"><img src={line.product.images[0]} alt={line.product.name} className="h-24 w-20 object-cover" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <Link to={`/product/${line.product.slug}`} className="block font-display text-xl font-semibold leading-tight hover:text-clay">{line.product.name}</Link>
                        {line.variant && <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-clay">{line.variant}</p>}
                      </div>
                      <button onClick={() => removeItem(line.key)} className="h-fit text-muted transition hover:text-clay" aria-label={`Remove ${line.product.name}`}><Trash2 size={16} /></button>
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <QuantityStepper size="sm" value={line.quantity} onChange={(quantity) => setQuantity(line.key, quantity)} />
                      <div className="text-right">
                        <p className="font-semibold">{formatINR(line.lineTotal)}</p>
                        <p className="text-xs text-muted">
                          {line.unitPrice < line.mrp && <span className="mr-1 line-through">{formatINR(line.mrp)}</span>}
                          {formatINR(line.unitPrice)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-border bg-cream/60 px-6 py-6">
              {savings > 0 && <p className="mb-2 flex justify-between text-sm text-clay"><span>Bulk savings</span><span>−{formatINR(savings)}</span></p>}
              <p className="flex justify-between text-base font-semibold"><span>Subtotal</span><span>{formatINR(subtotal)}</span></p>
              <p className="mt-2 text-xs leading-5 text-muted">Bulk prices apply automatically from 20 pieces of a product. Payment by UPI QR at checkout.</p>
              <Link to="/checkout" className="mt-5 flex justify-center bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa">Proceed to Checkout</Link>
              <button onClick={closeCart} className="mt-3 w-full text-center text-sm font-semibold text-muted underline-offset-4 hover:text-clay hover:underline">Continue Shopping</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
