import { ArrowUp, ArrowUpRight, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { businessConfig } from "../data/config";

const explore = [["Home", "/"], ["Catalogue", "/catalogue"], ["Fragrances", "/fragrances"], ["Candles", "/candles"], ["About", "/about"], ["Contact", "/contact"]];

export function Footer() {
  const connect = [
    { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/${businessConfig.whatsappNumber}` },
    { icon: Instagram, label: "Instagram", href: businessConfig.instagramUrl },
    { icon: Mail, label: businessConfig.email, href: `mailto:${businessConfig.email}` },
    { icon: Phone, label: businessConfig.phone, href: `tel:${businessConfig.phone.replace(/\s/g, "")}` },
  ];

  return (
    <footer className="grain overflow-hidden bg-charcoal text-ivory">
      <div className="container-px relative z-10 mx-auto max-w-[88rem] pt-20">
        <div className="grid gap-14 border-b border-ivory/10 pb-16 lg:grid-cols-[1.4fr_0.8fr_1fr]">
          <div>
            <div className="flex items-center gap-4">
              <img src="/logo.jpeg" alt="Fragrances by D'Ruaa logo" className="h-14 w-14 rounded-full object-contain" />
              <div className="font-display leading-none">
                <p className="text-3xl font-semibold">D'Ruaa</p>
                <p className="mt-1 font-sans text-[9px] font-semibold uppercase tracking-[0.42em] text-linen/60">Fragrances</p>
              </div>
            </div>
            <p className="mt-8 max-w-md font-display text-3xl italic leading-snug text-linen/90">
              Scents that turn spaces into experiences.
            </p>
            <a href={`https://wa.me/${businessConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="btn-light mt-8 !text-[11px]">
              Start an enquiry <ArrowUpRight size={14} />
            </a>
          </div>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-clay">Explore</h2>
            <ul className="mt-6 grid gap-3">
              {explore.map(([label, href]) => (
                <li key={href}><Link to={href} className="link-line text-sm text-linen/80 hover:text-ivory">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-clay">Connect</h2>
            <ul className="mt-6 grid gap-4">
              {connect.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex items-center gap-4 text-sm text-linen/80 transition-colors hover:text-ivory">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivory/15 transition-colors group-hover:border-clay group-hover:bg-clay"><Icon size={15} /></span>
                    <span className="break-all">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p aria-hidden className="select-none whitespace-nowrap py-6 text-center font-display text-[22vw] font-medium leading-[0.8] tracking-[-0.03em] text-ivory/[0.06] lg:text-[17rem]">
          D'Ruaa
        </p>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-ivory/10 py-6 text-[11px] uppercase tracking-[0.2em] text-linen/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Fragrances by D'Ruaa. All rights reserved.</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2 transition-colors hover:text-ivory">
            Back to top <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
