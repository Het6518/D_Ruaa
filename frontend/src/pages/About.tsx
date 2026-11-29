
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CategoryCard } from "../components/CategoryCard";
import { CTASection } from "../components/CTASection";
import { EditorialHero } from "../components/EditorialHero";
import { MeetFounder } from "../components/MeetFounder";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { usePageMeta } from "../utils/usePageMeta";

const process = [
  ["Compose", "Every blend begins with a feeling, from a quiet evening at home to a fresh morning drive."],
  ["Craft", "Each piece is poured, filled and finished by hand in small batches."],
  ["Finish", "Botanicals, wood caps and thoughtful labels give each piece a gift-ready finish."],
  ["Share", "Enquire directly for a single piece, a hamper or a customised bulk order."],
];

export function About() {
  usePageMeta("About | Fragrances by D'Ruaa", "Learn about the founder and how D'Ruaa fragrances and scented candles are made.");

  return (
    <main id="main-content" tabIndex={-1}>
      <EditorialHero
        label="About D'Ruaa"
        title={<>The story behind <em className="text-clay">the scent.</em></>}
        description="D'Ruaa began with a love of beautiful fragrances and thoughtfully made candles. Today, we handcraft small batches to bring warmth and character to the spaces you use every day."
        image={{ src: "/c1.jpeg", alt: "A D'Ruaa scented candle" }}
      >
        <Link to="/catalogue" className="btn-dark">Explore the collection <ArrowRight size={15} /></Link>
      </EditorialHero>

      <MeetFounder />

      <section className="container-px section-y bg-cream/60">
        <div className="editorial-shell">
          <SectionHeading eyebrow="How we work" title={<>From feeling <em className="text-clay">to fragrance.</em></>} />
          <ol className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {process.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 65} className="border-t border-border pt-5">
                <span className="eyebrow-plain">Step {i + 1}</span>
                <h3 className="mt-2 font-display text-3xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-px section-y">
        <div className="editorial-shell">
          <SectionHeading title={<>Discover the <em className="text-clay">collections.</em></>} />
          <div className="mt-9 grid gap-8 lg:grid-cols-2">
            <CategoryCard title="Fragrances" text="Car perfumes, wardrobe sachets and home diffusers." image="/i2.jpeg" href="/fragrances" />
            <CategoryCard title="Scented Candles" text="Hand-poured candles finished with botanicals, pearls and spice." image="/i7.jpeg" href="/candles" />
          </div>
        </div>
      </section>
      <CTASection />
    </main>
  );
}
