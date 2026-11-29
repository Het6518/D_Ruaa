
import { Link, useSearchParams } from "react-router-dom";
import { CTASection } from "../components/CTASection";
import { EditorialHero } from "../components/EditorialHero";
import { FilterBar } from "../components/FilterBar";
import { EmptyProducts, ProductGrid } from "../components/ProductGrid";
import { SearchBar } from "../components/SearchBar";
import { useCatalogue } from "../context/CatalogueContext";
import { usePageMeta } from "../utils/usePageMeta";


const heroes = {
  all: {
    label: "The Catalogue",
    name: "Our Collection",
    title: <>Find your <em className="text-clay">signature scent.</em></>,
    description: "Explore handcrafted fragrances for your car, wardrobe and home, alongside candles poured in small batches.",
    image: { src: "/i3.jpeg", alt: "D'Ruaa hanging car fragrances" },
  },
  fragrance: {
    label: "Fragrances",
    name: "Fragrances",
    title: <>Scent for <em className="text-clay">every space.</em></>,
    description: "Discover car perfumes, wardrobe sachets and home diffusers featuring D'Ruaa's signature blends.",
    image: { src: "/i2.jpeg", alt: "D'Ruaa fragrance bottles" },
  },
  candle: {
    label: "Scented Candles",
    name: "Scented Candles",
    title: <>A softer <em className="text-clay">kind of glow.</em></>,
    description: "Shop hand-poured candles dressed with botanicals and spice, made for quiet evenings and thoughtful gifting.",
    image: { src: "/i9.jpeg", alt: "D'Ruaa Peony Bloom scented candle" },
  },
};

export function Catalogue() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "all";
  const { products, categories, loading, error } = useCatalogue();
  const selected = categories.find(({ slug }) => slug === category);
  const representative = products.find((product) => product.category === category);
  const hero = category === "fragrance" || category === "candle" ? heroes[category] : selected
    ? { label: "The Catalogue", name: selected.name, title: selected.name, description: `Explore ${selected.name} by D'Ruaa.`, image: { src: representative?.images[0] ?? "/i3.jpeg", alt: representative?.name ?? "" } }
    : heroes.all;
  usePageMeta(`${hero.name} | Fragrances by D'Ruaa`, hero.description);

  const q = params.get("q") ?? "";
  const query = q.trim().toLowerCase();
  const family = params.get("family") ?? "all";
  const inCategory = products.filter((product) => category === "all" || product.category === category);
  const families = [...new Set(inCategory.flatMap((product) => product.fragranceFamily ? [product.fragranceFamily] : []))];
  const filtered = inCategory.filter((product) => {
    const text = [
      product.name, product.shortDescription, product.description, product.category, product.fragranceFamily,
      ...(product.profile ?? []), ...(product.notes?.top ?? []), ...(product.notes?.heart ?? []), ...(product.notes?.base ?? []),
    ].join(" ").toLowerCase();
    return text.includes(query) && (family === "all" || product.fragranceFamily === family);
  });

  function update(key: "q" | "category" | "family", value: string) {
    const next = new URLSearchParams(params);
    if (value && (value !== "all" || key === "q")) next.set(key, value);
    else next.delete(key);

    if (key === "category" && !products.some((product) => product.category === value && product.fragranceFamily === family)) {
      next.delete("family");
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function reset() {
    const next = new URLSearchParams(params);
    for (const key of ["q", "category", "family"]) next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <EditorialHero
        {...hero}
        breadcrumb={<><Link to="/" className="hover:text-clay">Home</Link><span className="mx-3 text-clay" aria-hidden="true">/</span><span aria-current="page">{hero.name}</span></>}
      >
        <a href="#collection" className="btn-dark">Browse products</a>
      </EditorialHero>

      <section id="collection" aria-labelledby="collection-title" className="container-px scroll-mt-24 pb-16 pt-12 sm:pb-20">
        <div className="editorial-shell">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="collection-title" className="font-display text-4xl font-medium sm:text-5xl">{hero.name}</h2>
            <p role="status" className="text-sm text-muted">{filtered.length} {filtered.length === 1 ? "piece" : "pieces"}</p>
          </div>
          <div className="panel mt-5 flex flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
            <FilterBar category={category} categories={categories} family={family} families={families} onCategory={(value) => update("category", value)} onFamily={(value) => update("family", value)} />
            <div className="w-full lg:max-w-[19rem]"><SearchBar value={q} onChange={(value) => update("q", value)} /></div>
          </div>
          <div className="mt-9">
            {loading ? <p role="status">Loading products…</p> : error ? <p role="alert">{error}</p> : filtered.length ? <ProductGrid products={filtered} /> : <EmptyProducts onReset={reset} />}
          </div>
        </div>
      </section>
      <CTASection />
    </main>
  );
}
