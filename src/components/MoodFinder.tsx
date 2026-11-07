import { Flame, Heart, Leaf, PartyPopper, ShoppingBag, Sparkles, Waves, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { moods } from "../data/moods";
import { getProductBySlug } from "../utils/productService";
import { formatINR, getMrp } from "../utils/pricing";

const icons: Record<string, LucideIcon> = { calm: Leaf, romantic: Heart, fresh: Waves, cozy: Flame, festive: PartyPopper, playful: Sparkles };

export function MoodFinder() {
  const [activeId, setActiveId] = useState(moods[0].id);
  const { addItem } = useCart();
  const mood = moods.find((item) => item.id === activeId) ?? moods[0];

  return (
    <section id="shop-by-mood" className="container-px section-y bg-linen/45">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Shop by Mood</p>
          <h2 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">How do you want to feel today?</h2>
          <p className="mt-4 text-base leading-7 text-muted">Pick a mood and we'll suggest the scents that match it.</p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3" role="tablist" aria-label="Moods">
          {moods.map((item) => {
            const Icon = icons[item.id] ?? Sparkles;
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(item.id)}
                className={`flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition ${active ? "border-charcoal bg-charcoal text-ivory" : "border-border bg-ivory hover:border-clay hover:text-clay"}`}
              >
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
        </div>

        <div key={mood.id} className="mt-12 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]" role="tabpanel">
          <div className="relative overflow-hidden bg-cream">
            <img src={mood.image} alt={mood.label} loading="lazy" className="aspect-[4/5] h-full w-full object-cover lg:aspect-auto" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 to-transparent p-6 pt-20 text-ivory">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-linen">{mood.label}</p>
              <p className="mt-2 font-display text-3xl font-semibold">{mood.tagline}</p>
              <p className="mt-2 text-sm leading-6 text-linen">{mood.description}</p>
            </div>
          </div>

          <ul className="grid gap-4">
            {mood.picks.map((pick) => {
              const product = getProductBySlug(pick.slug);
              if (!product) return null;
              const mrp = getMrp(product);
              return (
                <li key={`${pick.slug}-${pick.variant ?? ""}`} className="flex gap-4 border border-border bg-ivory p-4 sm:gap-6">
                  <Link to={`/product/${product.slug}`} className="shrink-0 overflow-hidden">
                    <img src={product.images[0]} alt={product.name} loading="lazy" className="h-28 w-24 object-cover transition duration-500 hover:scale-105 sm:h-32 sm:w-28" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">{pick.variant ?? (product.category === "fragrance" ? "Fragrance Product" : "Scented Candle")}</p>
                    <Link to={`/product/${product.slug}`} className="mt-1 font-display text-2xl font-semibold leading-tight hover:text-clay">
                      {pick.variant ? `${pick.variant} Car Fragrance` : product.name}
                    </Link>
                    <p className="mt-1 text-sm leading-6 text-muted">{pick.why}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <span className="font-semibold">{mrp !== undefined ? formatINR(mrp) : <span className="text-sm font-medium text-muted">Price on request</span>}</span>
                      {mrp !== undefined ? (
                        <button onClick={() => addItem(product.id, 1, pick.variant)} className="flex items-center gap-2 bg-charcoal px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-cocoa">
                          <ShoppingBag size={15} /> Add to Cart
                        </button>
                      ) : (
                        <Link to={`/product/${product.slug}`} className="border border-border px-4 py-2.5 text-sm font-semibold transition hover:border-clay">View & Enquire</Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
