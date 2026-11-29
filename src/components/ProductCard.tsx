
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { categoryLabel, getMrp } from "../utils/productService";

export function ProductCard({ product }: { product: Product }) {
  const mrp = getMrp(product);

  return (
    <article className="h-full">
      <Link to={`/product/${product.slug}`} className="product-card group flex h-full flex-col">
        <div className="photo-frame relative w-full">
          <img src={product.images[0]} alt="" loading="lazy" className="zoom-img aspect-[4/5] w-full object-cover" />
          {product.images[1] && (
            <img src={product.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100" />
          )}
        </div>
        <div className="flex flex-1 flex-col border-b border-border px-1 pb-5 pt-4">
          <p className="eyebrow-plain">{categoryLabel(product)}</p>
          <h3 className="mt-2 font-display text-3xl font-semibold leading-none group-hover:text-clay">{product.name}</h3>
          <p className="mt-3 flex-1 text-sm leading-6 text-muted">{product.shortDescription}</p>
          <div className="mt-4 flex min-h-9 items-center justify-between gap-2">
            <span className="font-display text-xl font-semibold text-cocoa">{mrp}</span>
            <span className="icon-ring ml-auto group-hover:border-clay group-hover:bg-clay group-hover:text-ivory" aria-hidden="true"><ArrowUpRight size={17} /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
