
import { Search } from "lucide-react";
import type { Product } from "../types/product";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % 4) * 65}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}

export function EmptyProducts({ onReset }: { onReset: () => void }) {
  return (
    <div className="panel mx-auto max-w-lg px-6 py-12 text-center sm:px-12">
      <span className="icon-ring mx-auto text-clay"><Search size={18} /></span>
      <h2 className="mt-4 font-display text-4xl font-medium">No scents found</h2>
      <p className="mt-3 text-muted">Try another name or scent note, or clear your filters.</p>
      <button type="button" onClick={onReset} className="btn-outline mt-7">Clear filters</button>
    </div>
  );
}
