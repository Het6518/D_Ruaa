import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../types/product";

export const categoryLabel = (product: Product) => (product.category === "fragrance" ? "Fragrance" : "Scented Candle");

// Pulls the "MRP Rs. 250" entry out of the sizes list so it can be shown as a price.
export const getMrp = (product: Product) => product.sizes?.find((size) => size.startsWith("MRP"))?.replace("MRP", "").trim();

export function ProductCard({ product, index }: { product: Product; index?: number }) {
  const [loaded, setLoaded] = useState(false);
  const mrp = getMrp(product);
  const href = `/product/${product.slug}`;

  return (
    <article className="group">
      <Link to={href} className="arch-sm relative block aspect-[4/5] w-full overflow-hidden bg-cream">
        {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-cream to-linen" />}
        <img
          src={product.images[0]}
          alt={`${product.name} by Fragrances by D'Ruaa`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={`zoom-img h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {product.images[1] && (
          <img src={product.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        )}
        <span className="absolute bottom-5 left-1/2 flex -translate-x-1/2 translate-y-4 items-center gap-2 whitespace-nowrap rounded-full bg-ivory/95 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal opacity-0 shadow-soft backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          Discover <ArrowUpRight size={13} />
        </span>
        {index !== undefined && (
          <span className="absolute left-5 top-[22%] font-display text-sm italic text-ivory/90 drop-shadow">N° {String(index + 1).padStart(2, "0")}</span>
        )}
      </Link>
      <div className="pt-6 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-clay">{categoryLabel(product)}</p>
        <Link to={href} className="mt-2 block font-display text-[1.65rem] font-medium leading-tight transition-colors hover:text-clay">{product.name}</Link>
        <p className="mx-auto mt-2 line-clamp-2 max-w-xs text-sm leading-6 text-muted">{product.shortDescription}</p>
        {mrp && <p className="mt-3 font-display text-lg italic text-cocoa">{mrp}</p>}
      </div>
    </article>
  );
}
