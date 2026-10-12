import { Reveal } from "./Reveal";

const pillars = ["Handcrafted in small batches", "Carefully sourced notes", "Made with intention"];

export function MeetFounder() {
  return (
    <section className="grain overflow-hidden bg-charcoal text-ivory">
      <div className="container-px section-y relative z-10 mx-auto grid max-w-[88rem] items-center gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <Reveal className="relative mx-auto w-full max-w-md">
          <div className="arch overflow-hidden border border-ivory/10 p-3">
            <img src="/founder.jpeg" alt="Founder of Fragrances by D'Ruaa" loading="lazy" className="arch aspect-[3/4] w-full object-cover" />
          </div>
          <div className="absolute -bottom-6 -right-2 rounded-full bg-clay px-6 py-4 text-center shadow-2xl sm:-right-8">
            <p className="font-display text-xl italic leading-none">Founder</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-linen">& Artisan</p>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow text-linen/80">The Artisan Behind the Scent</p>
            <h2 className="mt-6 font-display text-5xl font-medium leading-[1] sm:text-7xl">
              Meet the <em className="font-normal text-linen">founder.</em>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <blockquote className="relative mt-10 border-l border-clay pl-8">
              <span className="absolute -left-1 -top-8 font-display text-8xl leading-none text-clay/50">“</span>
              <p className="font-display text-2xl italic leading-snug text-ivory/95 sm:text-3xl">
                What started as a love for beautiful fragrances and thoughtfully made candles grew into a passion for creating scents that make everyday moments feel a little more special.
              </p>
            </blockquote>
            <p className="mt-8 max-w-xl text-base leading-8 text-linen/75">
              Every fragrance blend and scented candle is lovingly handcrafted with intention, bringing together refined aromatic notes and gentle warmth to turn any room into a memorable experience.
            </p>
            <img src="/signature.gif" alt="" className="mt-6 h-20 w-auto opacity-80 mix-blend-screen" loading="lazy" />
          </Reveal>
          <Reveal delay={250} className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-ivory/10 bg-ivory/10 sm:grid-cols-3">
            {pillars.map((pillar, i) => (
              <div key={pillar} className="bg-charcoal p-5">
                <span className="font-display text-sm italic text-clay">0{i + 1}</span>
                <p className="mt-2 text-[11px] font-semibold uppercase leading-5 tracking-[0.2em] text-linen/85">{pillar}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
