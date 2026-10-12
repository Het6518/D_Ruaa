import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function ProductGrid({ products, numbered = false }: { products: Product[]; numbered?: boolean }) {
  if (!products.length)
    return (
      <div className="arch-sm mx-auto max-w-xl bg-cream/70 px-8 pb-14 pt-20 text-center">
        <p className="font-display text-5xl italic text-clay">✦</p>
        <h2 className="mt-4 font-display text-4xl font-medium">No scents found</h2>
        <p className="mt-3 text-muted">Try another search, or browse the full collection.</p>
        <Link to="/catalogue" className="btn-outline mt-8">View all products</Link>
      </div>
    );
  return (
    <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % 4) * 110}>
          <ProductCard product={product} index={numbered ? i : undefined} />
        </Reveal>
      ))}
    </div>
  );
}
