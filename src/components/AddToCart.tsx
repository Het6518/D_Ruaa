import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import type { Product } from "../types/product";
import { formatINR, getPriceTiers, unitPriceFor } from "../utils/pricing";
import { QuantityStepper } from "./QuantityStepper";

export function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [variant, setVariant] = useState(product.variants?.[0]);
  const [quantity, setQuantity] = useState(1);
  const tiers = getPriceTiers(product);
  const unitPrice = unitPriceFor(product, quantity);

  return (
    <div className="mt-8 border border-border bg-cream/45 p-5 sm:p-6">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-4xl font-semibold">{formatINR(unitPrice)}</span>
        {unitPrice < tiers[0].price && <span className="text-sm text-muted line-through">{formatINR(tiers[0].price)}</span>}
        <span className="text-xs text-muted">per piece</span>
      </div>

      {tiers.length > 1 && (
        <ul className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
          {tiers.map((tier, i) => {
            const next = tiers[i + 1];
            const label = i === 0 ? `1–${(next?.minQty ?? 2) - 1} pcs` : next ? `${tier.minQty}–${next.minQty - 1} pcs` : `${tier.minQty}+ pcs`;
            const active = unitPrice === tier.price;
            return (
              <li key={tier.minQty} className={`border px-3 py-2 ${active ? "border-clay bg-ivory text-charcoal" : "border-border text-muted"}`}>
                <span className="block font-semibold uppercase tracking-[0.12em]">{label}</span>
                {formatINR(tier.price)} each
              </li>
            );
          })}
        </ul>
      )}

      {product.variants?.length ? (
        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em]">Choose Blend</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.variants.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setVariant(option)}
                className={`border px-4 py-2 text-sm transition ${variant === option ? "border-charcoal bg-charcoal text-ivory" : "border-border bg-white/60 hover:border-clay"}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <QuantityStepper value={quantity} onChange={setQuantity} />
        <button
          type="button"
          onClick={() => addItem(product.id, quantity, variant)}
          className="inline-flex flex-1 items-center justify-center gap-2 bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa focus-visible:ring-2 focus-visible:ring-clay"
        >
          <ShoppingBag size={17} /> Add to Cart · {formatINR(unitPrice * quantity)}
        </button>
      </div>
    </div>
  );
}
