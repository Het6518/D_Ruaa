import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CTASection } from "../components/CTASection";
import { FilterBar } from "../components/FilterBar";
import { ProductGrid } from "../components/ProductGrid";
import { SearchBar } from "../components/SearchBar";
import { getProducts } from "../utils/productService";
import { usePageMeta } from "../utils/usePageMeta";
import type { ProductCategory } from "../types/product";

const heroes = {
  all: { eyebrow: "The Catalogue", title: <>Explore our <em className="font-normal text-clay">collection.</em></>, text: "Fragrance products and hand-poured scented candles from Fragrances by D'Ruaa — every piece made in small batches.", images: ["/i3.jpeg", "/i9.jpeg", "/i7.jpeg"] },
  fragrance: { eyebrow: "Collection I.", title: <>Fragrance <em className="font-normal text-clay">products.</em></>, text: "Car perfumes, wardrobe sachets and home diffusers carrying D'Ruaa's signature blends into every space you move through.", images: ["/i2.jpeg", "/i5.jpeg", "/i1.jpeg"] },
  candle: { eyebrow: "Collection II.", title: <>Scented <em className="font-normal text-clay">candles.</em></>, text: "Hand-poured candles, dressed with botanicals and spice — designed for warm evenings, festive corners and thoughtful gifting.", images: ["/i9.jpeg", "/i8.jpeg", "/i7.jpeg"] },
};

export function Catalogue({ fixedCategory }: { fixedCategory?: ProductCategory }) {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = fixedCategory ?? params.get("category") ?? "all";
  const family = params.get("family") ?? "all";
  const title = fixedCategory === "fragrance" ? "Fragrance Products" : fixedCategory === "candle" ? "Scented Candles" : "Explore Our Collection";
  const hero = heroes[fixedCategory ?? "all"];
  usePageMeta(`${title} | Fragrances by D'Ruaa`, `Browse ${title.toLowerCase()} from Fragrances by D'Ruaa.`);
  const allProducts = getProducts();
  const inCategory = allProducts.filter((p) => category === "all" || p.category === category);
  const families = [...new Set(inCategory.map((p) => p.fragranceFamily).filter(Boolean))] as string[];
  const filtered = useMemo(() => allProducts.filter((product) => {
    const haystack = [product.name, product.shortDescription, product.description, product.category, product.fragranceFamily, ...(product.profile ?? []), ...(product.notes?.top ?? []), ...(product.notes?.heart ?? []), ...(product.notes?.base ?? [])].join(" ").toLowerCase();
    return (!q || haystack.includes(q.toLowerCase())) && (category === "all" || product.category === category) && (family === "all" || product.fragranceFamily === family);
  }), [allProducts, q, category, family]);
  const update = (key: string, value: string) => { const next = new URLSearchParams(params); value && value !== "all" ? next.set(key, value) : next.delete(key); if (fixedCategory && key === "category") return; setParams(next, { replace: true }); };

  return (
    <main>
      <section className="grain relative overflow-hidden bg-cream/60">
        <div className="container-px relative z-10 mx-auto grid max-w-[88rem] items-end gap-12 pb-16 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20 lg:pt-20">
          <div>
            <nav aria-label="Breadcrumb" className="rise text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
              <Link to="/" className="hover:text-clay">Home</Link>
              <span className="mx-3 text-clay">/</span>
              <span className="text-charcoal">{fixedCategory ? title : "Catalogue"}</span>
            </nav>
            <p className="eyebrow rise mt-10" style={{ animationDelay: "100ms" }}>{hero.eyebrow}</p>
            <h1 className="rise mt-6 font-display text-6xl font-medium leading-[0.95] tracking-[-0.02em] sm:text-8xl" style={{ animationDelay: "200ms" }}>{hero.title}</h1>
            <p className="rise mt-7 max-w-lg text-base leading-8 text-muted" style={{ animationDelay: "320ms" }}>{hero.text}</p>
          </div>
          <div className="hidden items-end justify-end gap-4 lg:flex">
            {hero.images.map((src, i) => (
              <div key={src} className="unveil w-1/3 overflow-hidden rounded-t-full" style={{ animationDelay: `${200 + i * 150}ms` }}>
                <img src={src} alt="" className={`w-full object-cover ${i === 1 ? "aspect-[3/5]" : "aspect-[3/4]"}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="sticky top-[68px] z-40 border-y border-border bg-ivory/85 backdrop-blur-xl">
        <div className="container-px mx-auto flex max-w-[88rem] flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
          <FilterBar category={category} family={family} families={families} showCategories={!fixedCategory} onCategory={(value) => update("category", value)} onFamily={(value) => update("family", value)} />
          <div className="flex items-center gap-5">
            <p className="hidden whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:block">
              <span className="text-charcoal">{filtered.length}</span> of {inCategory.length} pieces
            </p>
            <div className="w-full lg:w-80"><SearchBar value={q} onChange={(value) => update("q", value)} /></div>
          </div>
        </div>
      </div>

      <section className="container-px py-16 sm:py-20">
        <div className="mx-auto max-w-[88rem]">
          <ProductGrid products={filtered} />
        </div>
      </section>

      <CTASection />
    </main>
  );
}
