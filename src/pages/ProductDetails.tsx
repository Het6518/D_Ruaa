import { type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Accordion } from "../components/Accordion";
import { EnquiryButton } from "../components/EnquiryButton";
import { ProductGallery } from "../components/ProductGallery";
import { ProductGrid } from "../components/ProductGrid";
import { categoryLabel } from "../components/ProductCard";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import type { Product } from "../types/product";
import { getProductBySlug, getRelatedProducts } from "../utils/productService";
import { usePageMeta } from "../utils/usePageMeta";

const pills = (items?: string[]) =>
  items?.length ? (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => <li key={item} className="rounded-full border border-charcoal/15 bg-ivory px-4 py-2 text-xs font-medium text-charcoal">{item}</li>)}
    </ul>
  ) : null;

// Sizes mix real sizes ("180 GM") with price lines ("MRP Rs. 550", "Bulk 20-50 qty Rs. 523"); split them apart.
const splitSizes = (product: Product) => {
  const sizes: string[] = [];
  const prices: Array<{ label: string; price: string }> = [];
  for (const entry of product.sizes ?? []) {
    const match = entry.match(/^(MRP|Bulk.*?)\s+(Rs\..*)$/);
    if (match) prices.push({ label: match[1] === "MRP" ? "Single piece (MRP)" : match[1].replace("qty", "pieces"), price: match[2] });
    else sizes.push(entry);
  }
  return { sizes, prices };
};

const tiers = [["top", "Top", "First impression"], ["heart", "Heart", "The character"], ["base", "Base", "What lingers"]] as const;

function NotesPyramid({ product }: { product: Product }) {
  const rows = tiers.filter(([key]) => product.notes?.[key]?.length);
  if (!rows.length) return null;
  return (
    <div className="space-y-2">
      {rows.map(([key, label, hint], i) => (
        <div key={key} className="flex items-stretch gap-4">
          <div className="w-20 shrink-0 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-clay">{label}</p>
            <p className="mt-1 font-display text-sm italic text-muted">{hint}</p>
          </div>
          <div className="flex-1 rounded-2xl bg-cream/80 px-5 py-3.5 text-sm leading-6 text-charcoal" style={{ marginRight: `${(rows.length - 1 - i) * 6}%` }}>
            {product.notes![key]!.join(" · ")}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetails() {
  const { slug = "" } = useParams();
  const product = getProductBySlug(slug);
  usePageMeta(product ? `${product.name} | Fragrances by D'Ruaa` : "Product Not Found | Fragrances by D'Ruaa", product ? `Explore ${product.name} from Fragrances by D'Ruaa.` : "Product not found.");
  if (!product)
    return (
      <main className="container-px section-y mx-auto max-w-3xl text-center">
        <p className="font-display text-6xl italic text-clay">✦</p>
        <h1 className="mt-6 font-display text-6xl font-medium">Product not found</h1>
        <p className="mt-4 text-muted">This scent may have moved. Explore the full collection instead.</p>
        <Link to="/catalogue" className="btn-dark mt-10">Back to Catalogue</Link>
      </main>
    );

  const { sizes, prices } = splitSizes(product);
  const accordionItems = [
    product.description && { title: "Description", content: product.description },
    product.applications?.length && { title: "Applications", content: pills(product.applications) },
    product.waxType && { title: "Wax", content: product.waxType },
    product.usageInfo && !product.usageInfo.startsWith("MRP") && { title: "Usage & Care", content: product.usageInfo },
  ].filter(Boolean) as Array<{ title: string; content: ReactNode }>;
  const listing = product.category === "fragrance" ? ["Fragrances", "/fragrances"] : ["Candles", "/candles"];

  return (
    <main>
      <section className="container-px pb-20 pt-10 sm:pb-28">
        <div className="mx-auto max-w-[88rem]">
          <nav aria-label="Breadcrumb" className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            <Link to="/" className="hover:text-clay">Home</Link><span className="mx-3 text-clay">/</span>
            <Link to={listing[1]} className="hover:text-clay">{listing[0]}</Link><span className="mx-3 text-clay">/</span>
            <span className="text-charcoal">{product.name}</span>
          </nav>

          <div className="mt-10 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <ProductGallery images={product.images} name={product.name} />
            </div>

            <div>
              <p className="eyebrow rise">{categoryLabel(product)}{product.fragranceFamily ? ` · ${product.fragranceFamily}` : ""}</p>
              <h1 className="rise mt-5 font-display text-5xl font-medium leading-[0.98] tracking-[-0.01em] sm:text-7xl" style={{ animationDelay: "100ms" }}>{product.name}</h1>
              <p className="rise mt-6 text-[17px] leading-8 text-muted" style={{ animationDelay: "200ms" }}>{product.shortDescription}</p>

              {prices[0] && (
                <p className="rise mt-7 flex items-baseline gap-3" style={{ animationDelay: "300ms" }}>
                  <span className="font-display text-4xl font-medium">{prices[0].price}</span>
                  {prices.length > 1 && <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">Bulk pricing available</span>}
                </p>
              )}

              <div className="rise mt-9 grid gap-3 sm:grid-cols-2" style={{ animationDelay: "400ms" }}>
                <EnquiryButton product={product} label="Enquire Now" />
                <EnquiryButton product={product} label="WhatsApp Us" variant="secondary" />
              </div>

              {product.profile?.length ? (
                <Reveal className="mt-12">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-charcoal">Profile</h2>
                  <div className="mt-4">{pills(product.profile)}</div>
                </Reveal>
              ) : null}

              {product.notes && (
                <Reveal className="mt-12">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-charcoal">Scent Notes</h2>
                  <div className="mt-5"><NotesPyramid product={product} /></div>
                </Reveal>
              )}

              {(sizes.length > 0 || prices.length > 0) && (
                <Reveal className="mt-12">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-charcoal">Sizes & Pricing</h2>
                  {sizes.length > 0 && <div className="mt-4">{pills(sizes)}</div>}
                  {prices.length > 0 && (
                    <dl className="mt-5 overflow-hidden rounded-2xl border border-border">
                      {prices.map(({ label, price }, i) => (
                        <div key={label} className={`flex items-center justify-between px-5 py-4 ${i % 2 ? "bg-ivory" : "bg-cream/60"}`}>
                          <dt className="text-sm text-muted">{label}</dt>
                          <dd className="font-display text-xl font-medium">{price}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </Reveal>
              )}

              {accordionItems.length > 0 && <Reveal className="mt-12"><Accordion items={accordionItems} /></Reveal>}
            </div>
          </div>
        </div>
      </section>

      <section className="container-px section-y bg-cream/50">
        <div className="mx-auto max-w-[88rem]">
          <SectionHeading eyebrow="Related" title={<>You may <em className="font-normal text-clay">also like.</em></>} />
          <div className="mt-14"><ProductGrid products={getRelatedProducts(product, 4)} /></div>
        </div>
      </section>
    </main>
  );
}
