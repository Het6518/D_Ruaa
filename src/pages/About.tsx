import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CTASection } from "../components/CTASection";
import { MeetFounder } from "../components/MeetFounder";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { usePageMeta } from "../utils/usePageMeta";

const offerings = [
  { title: "Fragrance Products", text: "Car perfumes, wardrobe sachets and home diffusers — aromatic profiles arranged for discovery by family, notes and intended application.", image: "/i2.jpeg", href: "/fragrances" },
  { title: "Scented Candles", text: "Hand-poured candles presented through mood and fragrance direction, finished with botanicals, pearls and spice for décor and gifting.", image: "/i7.jpeg", href: "/candles" },
];

const process = [
  ["Compose", "Every blend begins as a feeling — a quiet evening, a festive room, a fresh morning drive."],
  ["Craft", "Each piece is poured, filled and dressed by hand in small batches, never mass-produced."],
  ["Finish", "Botanicals, wood caps and thoughtful labels give every product a gift-ready finish."],
  ["Share", "Enquire directly — for one piece, a hamper, or a fully customised bulk order."],
];

export function About() {
  usePageMeta("About | Fragrances by D'Ruaa", "Learn about Fragrances by D'Ruaa and its fragrance catalogue.");
  return (
    <main>
      <section className="grain relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 top-0 h-[30rem] w-[30rem] rounded-full bg-linen/70 blur-3xl" />
        <div className="container-px relative z-10 mx-auto grid max-w-[88rem] items-center gap-14 pb-20 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28 lg:pt-20">
          <div>
            <p className="eyebrow rise">About D'Ruaa</p>
            <h1 className="rise mt-7 font-display text-6xl font-medium leading-[0.92] tracking-[-0.02em] sm:text-8xl xl:text-[7rem]" style={{ animationDelay: "120ms" }}>
              The story <br />behind <em className="font-normal text-clay">D'Ruaa.</em>
            </h1>
            <p className="rise mt-8 max-w-xl text-[17px] leading-8 text-muted" style={{ animationDelay: "260ms" }}>
              Fragrances by D'Ruaa is a calm, considered home for fragrance products and scented candles. We believe fragrance is more than a scent — it's an experience. Every candle and fragrance is lovingly handcrafted to add warmth, personality and a touch of luxury to your space.
            </p>
            <Link to="/catalogue" className="rise btn-dark group mt-10" style={{ animationDelay: "380ms" }}>
              Explore the Collection <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:mr-0">
            <div className="unveil arch overflow-hidden shadow-[0_40px_80px_-30px_rgba(58,47,40,0.45)]">
              <img src="/c1.jpeg" alt="D'Ruaa scented candle" className="aspect-[3/4] w-full object-cover" />
            </div>
            <p className="float absolute -left-6 bottom-12 rounded-2xl bg-ivory/95 px-6 py-5 font-display text-2xl italic shadow-soft backdrop-blur sm:-left-14">
              Warm. Calm.<br />Intentional.
            </p>
          </div>
        </div>
      </section>

      <section className="grain bg-linen/50">
        <div className="container-px section-y relative z-10 mx-auto max-w-[88rem]">
          <SectionHeading eyebrow="What We Offer" title={<>Fragrances & <em className="font-normal text-clay">scented candles.</em></>} text="A catalogue built for easy exploration — scent profiles, notes, sizes and enquiry pathways kept beautifully simple." />
          <div className="mt-16 grid gap-10 md:grid-cols-2">
            {offerings.map((item, i) => (
              <Reveal key={item.title} delay={i * 150}>
                <Link to={item.href} className="group grid gap-6 sm:grid-cols-[0.8fr_1fr] sm:items-end">
                  <div className="overflow-hidden rounded-t-full">
                    <img src={item.image} alt={item.title} loading="lazy" className="zoom-img aspect-[3/4] w-full object-cover" />
                  </div>
                  <div className="pb-2">
                    <span className="font-display text-lg italic text-clay">{i === 0 ? "I." : "II."}</span>
                    <h2 className="mt-2 font-display text-4xl font-medium">{item.title}</h2>
                    <p className="mt-4 text-sm leading-7 text-muted">{item.text}</p>
                    <span className="link-line mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal">Explore <ArrowRight size={13} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-px section-y">
        <div className="mx-auto max-w-[88rem]">
          <SectionHeading eyebrow="Our Process" title={<>From feeling <em className="font-normal text-clay">to fragrance.</em></>} align="center" />
          <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {process.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 110} className="relative">
                <span className="font-display text-7xl font-medium italic text-linen">0{i + 1}</span>
                <div className="mt-2 h-px w-full bg-gradient-to-r from-clay to-transparent" />
                <h3 className="mt-6 font-display text-3xl font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <MeetFounder />
      <CTASection />
    </main>
  );
}
