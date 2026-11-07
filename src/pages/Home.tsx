import { Link } from "react-router-dom";
import { Sparkles, HandHeart, Home as HomeIcon, MessageCircle, type LucideIcon } from "lucide-react";
import { CategoryCard } from "../components/CategoryCard";
import { CTASection } from "../components/CTASection";
import { MeetFounder } from "../components/MeetFounder";
import { MoodFinder } from "../components/MoodFinder";
import { ProductGrid } from "../components/ProductGrid";
import { SectionHeading } from "../components/SectionHeading";
import { getFeaturedProducts } from "../utils/productService";
import { usePageMeta } from "../utils/usePageMeta";

const heroImage = "/i3.jpeg";
const candleImage = "/i9.jpeg";
const fragranceImage = "/i2.jpeg";

export function Home() {
  usePageMeta("Fragrances by D'Ruaa | Premium Fragrance Materials & Blends", "Shop fragrance materials, signature blends and custom fragrances from Fragrances by D'Ruaa, for personal use, gifting and bulk orders.");
  const featured = getFeaturedProducts().slice(0, 4);
  const values: Array<[LucideIcon, string, string]> = [
    [Sparkles, "Signature Blends", "Seven house blends, from opulent oud to airy aquatics, each composed around a single mood."],
    [HandHeart, "Custom Fragrances", "Tell us the notes you love and we'll create a fragrance made just for you or your brand."],
    [HomeIcon, "For Every Application", "Car perfumes, wardrobe sachets, diffusers and candles, all carrying D'Ruaa scents."],
    [MessageCircle, "Bulk & Business Orders", "Tiered bulk pricing for retailers, gifting and corporate orders, with direct support on WhatsApp."],
  ];
  return <>
    <section className="container-px mx-auto grid max-w-7xl items-center gap-10 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:py-10">
      <div><p className="eyebrow">Fragrance Materials & Signature Blends</p><h1 className="mt-4 font-display text-5xl font-semibold leading-[0.98] sm:text-7xl">Fragrance, crafted at its source.</h1><p className="mt-6 max-w-xl text-base leading-8 text-muted">Discover D'Ruaa's fragrance materials and signature blends: carefully composed scents for cars, wardrobes, homes and custom creations, available for personal use and in bulk.</p><div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link to="/fragrances" className="bg-charcoal px-6 py-4 text-center text-sm font-semibold text-ivory">Shop Fragrances</Link><Link to="/contact" className="border border-border px-6 py-4 text-center text-sm font-semibold">Enquire Now</Link></div></div>
      <div className="relative"><img src={heroImage} alt="D'Ruaa signature fragrance bottles" className="aspect-[5/5] w-full object-cover shadow-soft" /><div className="absolute bottom-6 left-6 bg-ivory/90 p-5 backdrop-blur"><p className="font-display text-2xl font-semibold">Pure. Refined. Lasting.</p></div></div>
    </section>
    <section className="container-px section-y bg-cream/60"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]"><img src={fragranceImage} alt="Fragrance bottle close up" className="aspect-[5/4] w-full object-cover" /><SectionHeading eyebrow="About D'Ruaa" title="Built on the beauty of fragrance." text="D'Ruaa is a fragrance house at heart. We work with quality aromatic materials to compose signature blends, from rich oud and amber to bright citrus and soft florals. Our scents travel into car perfumes, wardrobe sachets, diffusers and candles, and we create custom fragrances for individuals, retailers and brands." /></div></section>
    <section className="container-px section-y"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="Collections" title="Explore Our Fragrances" align="center" /><div className="mt-12 grid gap-7 lg:grid-cols-2"><CategoryCard title="Fragrance Products" text="Signature blends and fragrance materials for cars, wardrobes, homes and custom creations, with bulk pricing for larger orders." image={fragranceImage} href="/fragrances" /><CategoryCard title="Scented Candles" text="Our signature fragrances, poured into hand-finished candles for home and gifting." image={candleImage} href="/candles" /></div></div></section>

    <MoodFinder />
    <section className="container-px section-y bg-white/45"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="Featured" title="Featured Fragrances" text="A selection of our most-loved fragrance products." /><div className="mt-12"><ProductGrid products={featured} /></div></div></section>
    <section className="container-px section-y"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="Why D'Ruaa" title="Fragrance first, always." align="center" /><div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{values.map(([Icon, title, text]) => <div key={String(title)} className="border border-border bg-cream/55 p-6"><Icon className="text-clay" size={28} /><h3 className="mt-5 font-display text-2xl font-semibold">{String(title)}</h3><p className="mt-3 text-sm leading-6 text-muted">{String(text)}</p></div>)}</div></div></section>
    <section className="container-px section-y bg-linen/45"><div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2"><div className="flex flex-col justify-center"><p className="eyebrow">Custom Fragrance</p><h2 className="mt-3 font-display text-5xl font-semibold">A fragrance that's entirely yours.</h2><p className="mt-5 text-base leading-8 text-muted">Share the notes, mood or memory you have in mind and we'll compose a fragrance around it, for a personal signature, a retail product or your brand.</p><Link to="/fragrances" className="mt-8 text-sm font-semibold text-clay">Explore Fragrances →</Link><Link to="/contact" className="mt-3 text-sm font-semibold text-charcoal hover:text-clay">Request a custom blend →</Link></div><img src="/i8.jpeg" alt="Spiced D'RUAA candle" className="aspect-[4/3] w-full object-cover object-center" /></div></section>
    <MeetFounder />
    <CTASection />
  </>;
}

