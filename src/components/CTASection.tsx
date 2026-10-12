import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createWhatsAppUrl } from "../utils/whatsapp";
import { Reveal } from "./Reveal";

export function CTASection() {
  return (
    <section className="container-px py-20 sm:py-24">
      <Reveal className="grain relative mx-auto max-w-[88rem] overflow-hidden rounded-[2.5rem] bg-cocoa px-6 py-20 text-center text-ivory sm:px-12 sm:py-28">
        <img src="/i8.jpeg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-br from-cocoa/80 via-charcoal/70 to-clay/60" />
        <div className="relative z-10">
          <p className="eyebrow text-linen">Personal Enquiry</p>
          <h2 className="mx-auto mt-6 max-w-4xl font-display text-5xl font-medium leading-[0.98] sm:text-7xl lg:text-8xl">
            Have a fragrance <em className="font-normal text-linen">in mind?</em>
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-linen/85">
            Tell us the mood, the space or the occasion — we'll help you find the right scent, or blend one just for you.
          </p>
          <div className="mt-11 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={createWhatsAppUrl("Hi, I am looking for a fragrance product from Fragrances by D'Ruaa.")} target="_blank" rel="noreferrer" className="btn-light">
              WhatsApp Us <ArrowUpRight size={15} />
            </a>
            <Link to="/contact" className="btn-outline-light">Contact Us</Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
