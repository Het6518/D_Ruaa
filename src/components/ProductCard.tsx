import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import type { Product } from "../types/product";
import { formatINR, getMrp } from "../utils/pricing";

export function ProductCard({ product }: { product: Product }) {
  const [loaded, setLoaded] = useState(false);
  const { addItem } = useCart();
  const mrp = getMrp(product);
  const href = `/product/${product.slug}`;

  return (
    <article className="group flex flex-col">
      <Link to={href} className="relative block overflow-hidden bg-cream aspect-[4/5] w-full">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream">
            <div className="w-10 h-10 rounded-full border-2 border-clay/20 border-t-clay animate-spin flex items-center justify-center">
              <img src="/logo.jpeg" alt="" className="w-5 h-5 rounded-full object-contain" />
            </div>
          </div>
        )}
        <img
          src={product.images[0]}
          alt={`${product.name} by Fragrances by D'Ruaa`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">{product.category === "fragrance" ? "Fragrance Product" : "Scented Candle"}</p>
        <Link to={href} className="mt-2 block font-display text-2xl font-semibold hover:text-clay">{product.name}</Link>
        <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{product.shortDescription}</p>
        <p className="mt-3 text-base font-semibold">{mrp !== undefined ? formatINR(mrp) : <span className="text-sm font-medium text-muted">Price on request</span>}</p>
        <div className="mt-auto pt-4">
          {mrp === undefined ? (
            <Link to={href} className="flex w-full justify-center border border-border px-4 py-3 text-sm font-semibold transition hover:border-clay">Enquire for Price</Link>
          ) : product.variants?.length ? (
            <Link to={href} className="flex w-full items-center justify-center gap-2 border border-charcoal px-4 py-3 text-sm font-semibold transition hover:bg-charcoal hover:text-ivory">Choose Blend</Link>
          ) : (
            <button onClick={() => addItem(product.id)} className="flex w-full items-center justify-center gap-2 bg-charcoal px-4 py-3 text-sm font-semibold text-ivory transition hover:bg-cocoa">
              <ShoppingBag size={16} /> Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
