import { ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/pricing";
import { QuantityStepper } from "./QuantityStepper";

export function CartDrawer() {
  const { lines, count, subtotal, savings, stockIssues, isOpen, closeCart, setQuantity, removeItem } = useCart();
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const drawer = dialog.current;
    if (isOpen && drawer && !drawer.open) drawer.showModal();
    if (!isOpen && drawer?.open) drawer.close();
  }, [isOpen]);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <dialog
      ref={dialog}
      onClose={closeCart}
      onClick={(event) => { if (event.target === event.currentTarget) closeCart(); }}
      aria-label="Shopping cart"
      className="cart-dialog fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md bg-ivory text-charcoal shadow-soft backdrop:bg-charcoal/45"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-3xl font-semibold">Your Cart <span className="text-lg text-muted">({count})</span></h2>
          <button type="button" autoFocus onClick={closeCart} className="icon-ring hover:border-clay" aria-label="Close cart"><X size={18} /></button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={40} className="text-clay" strokeWidth={1.4} />
            <p className="mt-5 font-display text-3xl">Your cart is empty</p>
            <p className="mt-2 text-sm text-muted">Explore our fragrances and candles to find something you love.</p>
            <Link to="/catalogue" onClick={closeCart} className="btn-dark mt-8">Explore Collection</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-4 py-5">
                  <Link to={`/product/${line.product.slug}`} onClick={closeCart} className="shrink-0"><img src={line.product.images[0]} alt={line.product.name} className="arch-sm h-24 w-20 object-cover" /></Link>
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
              <p className="mt-2 text-xs leading-5 text-muted">Bulk prices apply automatically when available. Your delivery total appears at checkout.</p>
              {stockIssues.length ? (
                <ul className="mt-3 space-y-1 text-sm text-clay" role="status">
                  {stockIssues.map((issue) => <li key={issue}>{issue}</li>)}
                </ul>
              ) : <Link to="/checkout" onClick={closeCart} className="btn-dark mt-5 w-full">Proceed to checkout</Link>}
              <button onClick={closeCart} className="mt-3 w-full text-center text-sm font-semibold text-muted underline-offset-4 hover:text-clay hover:underline">Continue Shopping</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
