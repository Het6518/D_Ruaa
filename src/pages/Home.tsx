import { ArrowRight, ArrowUpRight, Gift, HandHeart, Sparkles, Wind, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { CategoryCard } from "../components/CategoryCard";
import { CTASection } from "../components/CTASection";
import { MeetFounder } from "../components/MeetFounder";
import { ProductGrid } from "../components/ProductGrid";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { getFeaturedProducts, getProductsByCategory } from "../utils/productService";
import { usePageMeta } from "../utils/usePageMeta";

const notes = ["Bergamot", "White Royal Oud", "Amber", "Jasmine", "Ylang-Ylang", "Sandalwood", "Tuberose", "Neroli", "Vanilla", "Cinnamon", "Star Anise", "Lemongrass", "Peony"];

const blends = [
  { name: "The Radiant Oud", notes: "Bergamot · White Royal Oud · Amber", mood: "Opulent" },
  { name: "Candy Eclat", notes: "Strawberry · Blackcurrant · Vanilla", mood: "Playful" },
  { name: "Carnivelle", notes: "Pear · Mint · Cinnamon", mood: "Spirited" },
  { name: "Florene", notes: "Jasmine · Ylang-Ylang · Sandalwood", mood: "Romantic" },
  { name: "Zenou", notes: "Lemongrass · Lemon · Oud", mood: "Grounding" },
  { name: "Aurella", notes: "Tuberose · Jasmine · Neroli", mood: "Luminous" },
  { name: "Ocean Breeze", notes: "A fresh aquatic blend", mood: "Airy" },
];

const values: Array<[LucideIcon, string, string]> = [
  [Sparkles, "Curated Fragrances", "A carefully presented range of fragrance profiles, from opulent oud to airy aquatics."],
  [HandHeart, "Thoughtful Craft", "Each piece poured, dressed and finished by hand with attention to scent and detail."],
  [Wind, "For Every Space", "Cars, wardrobes, desks and living rooms — a scent for every corner of life."],
  [Gift, "Made for Gifting", "Bulk, festive and corporate gifting with customised fragrances on request."],
];

function RotatingBadge() {
  return (
    <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-ivory/95 shadow-soft backdrop-blur sm:h-36 sm:w-36">
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full text-charcoal">
        <defs><path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
        <text fontSize="8.4" letterSpacing="2.6" fill="currentColor" fontFamily="Inter" fontWeight="600">
          <textPath href="#badge-circle">HANDCRAFTED ✦ SMALL BATCH ✦ D'RUAA ✦</textPath>
        </text>
      </svg>
      <img src="/logo.jpeg" alt="" className="h-14 w-14 rounded-full object-contain" />
    </div>
  );
}

export function Home() {
  usePageMeta("Fragrances by D'Ruaa | Premium Fragrance Catalogue", "Explore fragrance products and scented candles from Fragrances by D'Ruaa.");
  const featured = getFeaturedProducts().slice(0, 4);
  const fragranceCount = getProductsByCategory("fragrance").length;
  const candleCount = getProductsByCategory("candle").length;

  return (
    <main>
      {/* Hero */}
      <section className="grain relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-linen/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-cream blur-3xl" />
        <div className="container-px relative z-10 mx-auto grid max-w-[88rem] items-center gap-14 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-16">
          <div>
            <p className="eyebrow rise">The Art of Fragrance</p>
            <h1 className="mt-7 font-display text-[3.4rem] font-medium leading-[0.92] tracking-[-0.02em] sm:text-8xl xl:text-[7.4rem]">
              <span className="rise block" style={{ animationDelay: "120ms" }}>Scents that</span>
              <span className="rise block" style={{ animationDelay: "240ms" }}>turn <em className="font-normal text-clay">spaces</em></span>
              <span className="rise block" style={{ animationDelay: "360ms" }}>into experiences.</span>
            </h1>
            <p className="rise mt-8 max-w-lg text-[17px] leading-8 text-muted" style={{ animationDelay: "500ms" }}>
              Handcrafted fragrance products and beautifully dressed scented candles — composed in small batches to bring warmth, character and quiet luxury into every room.
            </p>
            <div className="rise mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "620ms" }}>
              <Link to="/catalogue" className="btn-dark group">Explore Collection <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" /></Link>
              <Link to="/contact" className="btn-outline">Enquire Now</Link>
            </div>
            <dl className="rise mt-14 grid max-w-lg grid-cols-3 divide-x divide-border border-y border-border py-5" style={{ animationDelay: "760ms" }}>
              {[["7", "Signature blends"], ["100%", "Handcrafted"], ["Bulk", "& gifting orders"]].map(([value, label]) => (
                <div key={label} className="px-4 first:pl-0">
                  <dt className="font-display text-3xl font-medium text-charcoal">{value}</dt>
                  <dd className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mr-0">
            <div className="unveil arch overflow-hidden shadow-[0_40px_80px_-30px_rgba(58,47,40,0.45)]">
              <img src="/i3.jpeg" alt="D'Ruaa car fragrance bottles in warm sunlight" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="float absolute -bottom-8 -left-4 w-36 overflow-hidden rounded-t-full border-[6px] border-ivory shadow-soft sm:-left-12 sm:w-48">
              <img src="/i9.jpeg" alt="Peony Bloom scented candle" className="aspect-[3/4] w-full object-cover" />
            </div>
            <div className="absolute -right-2 top-10 sm:-right-8">
              <RotatingBadge />
            </div>
          </div>
        </div>
      </section>

      {/* Notes marquee */}
      <section aria-label="Notes we work with" className="overflow-hidden border-y border-border bg-cream/70 py-7">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {notes.map((note) => (
                <span key={note} className="flex items-center gap-10 pr-10 font-display text-4xl italic text-cocoa sm:text-5xl">
                  {note}
                  <span className="text-xl not-italic text-clay">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Manifesto */}
      <section className="container-px section-y">
        <Reveal className="mx-auto max-w-5xl text-center">
          <p className="eyebrow-plain">— About D'Ruaa —</p>
          <p className="mt-10 font-display text-[2rem] font-medium leading-[1.25] sm:text-5xl sm:leading-[1.18]">
            We believe fragrance is more than a scent
            <img src="/i2.jpeg" alt="" className="mx-3 inline-block h-12 w-20 -translate-y-1 rounded-full object-cover align-middle sm:h-16 sm:w-28" />
            it's an <em className="font-normal text-clay">experience.</em> Every candle and fragrance is lovingly handcrafted to add warmth, personality
            <img src="/i7.jpeg" alt="" className="mx-3 inline-block h-12 w-12 -translate-y-1 rounded-full object-cover align-middle sm:h-16 sm:w-16" />
            and a touch of luxury to your space.
          </p>
          <Link to="/about" className="link-line mt-12 text-[12px] font-semibold uppercase tracking-[0.24em] text-clay">
            Our story <ArrowRight size={14} />
          </Link>
        </Reveal>
      </section>

      {/* Collections */}
      <section className="container-px pb-20 sm:pb-28 lg:pb-36">
        <div className="mx-auto max-w-[88rem]">
          <SectionHeading eyebrow="Collections" title={<>Two ways to <em className="font-normal text-clay">fill a room.</em></>} align="center" />
          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:gap-14">
            <Reveal>
              <CategoryCard number="I." title="Fragrances" text="Car perfumes, wardrobe sachets and home diffusers in D'Ruaa's signature blends." image="/i2.jpeg" href="/fragrances" count={fragranceCount} />
            </Reveal>
            <Reveal delay={150} className="md:mt-24">
              <CategoryCard number="II." title="Candles" text="Hand-poured candles designed to bring warmth, character and beautiful aromas into your space." image="/i9.jpeg" href="/candles" count={candleCount} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Signature blends */}
      <section className="grain bg-linen/50">
        <div className="container-px section-y relative z-10 mx-auto grid max-w-[88rem] gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading eyebrow="The Signature Blends" title={<>Seven scents, <em className="font-normal text-clay">seven moods.</em></>} text="Our signature blends, available as 10 ML hanging car fragrances — each composed around a single feeling." />
            <Reveal delay={150} className="mt-10 hidden overflow-hidden rounded-t-full lg:block">
              <img src="/i4.jpeg" alt="D'Ruaa car fragrances" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </Reveal>
          </div>
          <ol className="border-t border-charcoal/15">
            {blends.map((blend, i) => (
              <Reveal as="li" key={blend.name} delay={i * 60}>
                <Link to="/product/car-fragrances-10ml" className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 border-b border-charcoal/15 py-7 transition-colors duration-500 hover:bg-ivory/60 sm:gap-8 sm:px-4">
                  <span className="font-display text-base italic text-muted">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-3xl font-medium transition-all duration-500 group-hover:translate-x-2 group-hover:text-clay sm:text-[2.6rem]">{blend.name}</h3>
                    <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">{blend.notes}</p>
                  </div>
                  <span className="flex items-center gap-3">
                    <span className="hidden font-display text-lg italic text-cocoa sm:inline">{blend.mood}</span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-clay group-hover:bg-clay group-hover:text-ivory">
                      <ArrowUpRight size={16} />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured */}
      <section className="container-px section-y">
        <div className="mx-auto max-w-[88rem]">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Featured" title={<>Featured <em className="font-normal text-clay">scents.</em></>} text="A small selection from the current catalogue." />
            <Reveal>
              <Link to="/catalogue" className="btn-outline group">View all <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" /></Link>
            </Reveal>
          </div>
          <div className="mt-16"><ProductGrid products={featured} numbered /></div>
        </div>
      </section>

      {/* Values */}
      <section className="container-px pb-20 sm:pb-28 lg:pb-36">
        <div className="mx-auto max-w-[88rem]">
          <SectionHeading eyebrow="Why D'Ruaa" title={<>Quiet details, <em className="font-normal text-clay">clear discovery.</em></>} align="center" />
          <div className="mt-16 grid gap-px overflow-hidden border-y border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {values.map(([Icon, title, text], i) => (
              <Reveal key={title} delay={i * 100} className="group bg-ivory px-2 py-10 sm:px-8">
                <div className="flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-clay transition-all duration-500 group-hover:bg-clay group-hover:text-ivory"><Icon size={22} strokeWidth={1.5} /></span>
                  <span className="font-display text-5xl italic text-border">0{i + 1}</span>
                </div>
                <h3 className="mt-8 font-display text-[1.75rem] font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Your space, your scent */}
      <section className="container-px pb-20 sm:pb-28 lg:pb-36">
        <div className="mx-auto grid max-w-[88rem] items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal className="relative order-2 lg:order-1">
            <img src="/i8.jpeg" alt="Dusk and Spice D'Ruaa candle" loading="lazy" className="aspect-[4/5] w-[82%] rounded-[2rem] object-cover" />
            <img src="/i5.jpeg" alt="D'Ruaa wardrobe sachet" loading="lazy" className="absolute -bottom-10 right-0 aspect-square w-[46%] rounded-t-full border-[8px] border-ivory object-cover shadow-soft" />
          </Reveal>
          <Reveal delay={150} className="order-1 lg:order-2">
            <p className="eyebrow">Your Space, Your Scent</p>
            <h2 className="mt-6 font-display text-5xl font-medium leading-[1] sm:text-7xl">
              Find a scent that <em className="font-normal text-clay">feels like you.</em>
            </h2>
            <p className="mt-7 max-w-lg text-base leading-8 text-muted">
              Fragrance can shape the feeling of a room, mark a memory and bring softness to everyday moments. Tell us what you love — we'll help you find it, or customise a blend that's entirely yours.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/fragrances" className="btn-dark group">Explore Fragrances <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" /></Link>
              <Link to="/candles" className="btn-outline">Shop Candles</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <MeetFounder />
      <CTASection />
    </main>
  );
}
