import { type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useCatalogue } from "../context/CatalogueContext";
import { AddToCart } from "../components/AddToCart";
import { formatINR, isPurchasable } from "../utils/pricing";
import { Accordion } from "../components/Accordion";
import { EnquiryButton } from "../components/EnquiryButton";
import { ProductGallery } from "../components/ProductGallery";
import { ProductGrid } from "../components/ProductGrid";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import type { Product } from "../types/product";
import { categoryLabel, getRelatedProducts } from "../utils/productService";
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
    if (match && match[1] === "MRP" && typeof product.price === "number") {
      if (product.price > 0) prices.push({ label: "Single piece (MRP)", price: formatINR(product.price) });
    } else if (match) {
      prices.push({ label: match[1] === "MRP" ? "Single piece (MRP)" : match[1].replace("qty", "pieces"), price: match[2] });
    }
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
  const { products, loading, error } = useCatalogue();
  const product = products.find((item) => item.slug === slug);
  usePageMeta(product ? `${product.name} | Fragrances by D'Ruaa` : "Product Not Found | Fragrances by D'Ruaa", product ? `Explore ${product.name} from Fragrances by D'Ruaa.` : "Product not found.");
  if (loading || error) return <main id="main-content" className="container-px section-y" role={error ? "alert" : "status"}>{error || "Loading product…"}</main>;
  if (!product)
    return (
      <main id="main-content" tabIndex={-1} className="container-px section-y mx-auto max-w-3xl text-center">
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
  const listing = [categoryLabel(product), `/catalogue?category=${encodeURIComponent(product.category)}`];

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="container-px border-b border-border bg-cream/45 pb-16 pt-8 sm:pb-24">
        <div className="editorial-shell">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-y-2 text-xs text-muted">
            <Link to="/" className="hover:text-clay">Home</Link><span className="mx-3 text-clay">/</span>
            <Link to={listing[1]} className="hover:text-clay">{listing[0]}</Link><span className="mx-3 text-clay">/</span>
            <span aria-current="page" className="text-charcoal">{product.name}</span>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:self-start [@media(min-width:1024px)_and_(min-height:950px)]:sticky [@media(min-width:1024px)_and_(min-height:950px)]:top-24">
              <ProductGallery key={product.id} images={product.images} name={product.name} />
            </div>

            <div>
              <p className="eyebrow rise flex-wrap">{categoryLabel(product)}{product.fragranceFamily ? ` · ${product.fragranceFamily}` : ""}</p>
              <h1 className="editorial-title rise mt-5" style={{ animationDelay: "100ms" }}>{product.name}</h1>
              <p className="rise mt-6 text-[17px] leading-8 text-muted" style={{ animationDelay: "200ms" }}>{product.shortDescription}</p>

              {prices[0] && !isPurchasable(product) && (
                <p className="rise mt-7 flex items-baseline gap-3" style={{ animationDelay: "300ms" }}>
                  <span className="font-display text-4xl font-medium">{prices[0].price}</span>
                  {prices.length > 1 && <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">Bulk pricing available</span>}
                </p>
              )}

              {isPurchasable(product) && ((product.stock ?? 0) > 0 ? <AddToCart key={product.id} product={product} /> : <p className="mt-6 text-clay">Out of stock</p>)}
              <div className="mt-5 max-w-sm">
                <EnquiryButton product={product} label="Enquire on WhatsApp" variant={isPurchasable(product) ? "secondary" : "primary"} />

              </div>

              {product.profile?.length ? (
                <Reveal className="mt-9 border-t border-border pt-6">
                  <h2 className="font-display text-3xl font-semibold text-charcoal">Profile</h2>
                  <div className="mt-4">{pills(product.profile)}</div>
                </Reveal>
              ) : null}

              {product.notes && (
                <Reveal className="mt-9 border-t border-border pt-6">
                  <h2 className="font-display text-3xl font-semibold text-charcoal">Scent Notes</h2>
                  <div className="mt-5"><NotesPyramid product={product} /></div>
                </Reveal>
              )}

              {(sizes.length > 0 || prices.length > 0) && (
                <Reveal className="mt-9 border-t border-border pt-6">
                  <h2 className="font-display text-3xl font-semibold text-charcoal">Sizes & Pricing</h2>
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

              {accordionItems.length > 0 && <Reveal className="mt-9 border-t border-border pt-6"><Accordion items={accordionItems} /></Reveal>}
            </div>
          </div>
        </div>
      </section>

      <section className="container-px section-y">
        <div className="editorial-shell">
          <SectionHeading eyebrow="Related" title={<>You may <em className="font-normal text-clay">also like.</em></>} />
          <div className="mt-14"><ProductGrid products={getRelatedProducts(products, product, 4)} /></div>
        </div>
      </section>
    </main>
  );
}
