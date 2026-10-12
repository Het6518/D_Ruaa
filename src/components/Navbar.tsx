import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { businessConfig } from "../data/config";

const leftItems = [["Catalogue", "/catalogue"], ["Fragrances", "/fragrances"], ["Candles", "/candles"]];
const rightItems = [["About", "/about"], ["Contact", "/contact"]];
const allItems = [["Home", "/"], ...leftItems, ...rightItems];

const announcements = ["Handcrafted in small batches", "Bulk & corporate gifting enquiries welcome", "Customised fragrances on request", "Enquire directly on WhatsApp"];

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-center gap-3" aria-label="Fragrances by D'Ruaa — Home">
      <img src="/logo.jpeg" alt="" className="h-11 w-11 shrink-0 rounded-full border border-border object-contain transition-transform duration-700 group-hover:rotate-[8deg]" />
      <span className="flex flex-col font-display leading-none">
        <span className="text-[1.6rem] font-semibold tracking-wide">D'Ruaa</span>
        <span className="mt-1 text-[9px] font-sans font-semibold uppercase tracking-[0.42em] text-muted">Fragrances</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `link-line text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors hover:text-clay ${isActive ? "text-clay after:!scale-x-100" : "text-charcoal"}`;

  return (
    <>
      <div className="overflow-hidden bg-charcoal py-2.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-linen">
        <div className="marquee-track marquee-slow">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
              {[...announcements, ...announcements].map((text, i) => (
                <span key={i} className="flex items-center gap-8 px-4">
                  {text}
                  <span className="text-clay">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-border/70 bg-ivory/85 shadow-[0_10px_40px_-20px_rgba(58,47,40,0.25)] backdrop-blur-xl" : "border-b border-transparent bg-ivory"}`}>
        <nav className={`container-px mx-auto grid max-w-[88rem] grid-cols-[1fr_auto_1fr] items-center transition-all duration-500 ${scrolled ? "py-2.5" : "py-4"}`}>
          <div className="hidden items-center gap-9 lg:flex">
            {leftItems.map(([label, href]) => <NavLink key={href} to={href} className={navClass}>{label}</NavLink>)}
          </div>
          <button className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu size={18} />
          </button>

          <Logo />

          <div className="flex items-center justify-end gap-9">
            <div className="hidden items-center gap-9 lg:flex">
              {rightItems.map(([label, href]) => <NavLink key={href} to={href} className={navClass}>{label}</NavLink>)}
            </div>
            <a href={`https://wa.me/${businessConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="btn-dark hidden !px-5 !py-3 !text-[11px] lg:inline-flex">
              Enquire <ArrowUpRight size={14} />
            </a>
            <a href={`https://wa.me/${businessConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full bg-charcoal text-ivory lg:hidden" aria-label="Enquire on WhatsApp">
              <ArrowUpRight size={18} />
            </a>
          </div>
        </nav>
      </header>

      {/* Full-screen mobile menu */}
      <div className={`fixed inset-0 z-[60] flex flex-col bg-charcoal text-ivory transition-all duration-700 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`} style={{ transitionTimingFunction: "var(--ease-luxe)" }}>
        <div className="container-px flex items-center justify-between py-5">
          <span className="font-display text-2xl font-semibold">D'Ruaa</span>
          <button className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>
        <div className="container-px flex flex-1 flex-col justify-center gap-1">
          {allItems.map(([label, href], i) => (
            <NavLink
              key={href}
              to={href}
              end={href === "/"}
              className={({ isActive }) => `group flex items-baseline gap-5 py-2 font-display text-5xl font-medium transition-all duration-700 ${isActive ? "text-clay" : "text-ivory"} ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
            >
              <span className="font-sans text-[11px] font-semibold tracking-[0.2em] text-linen/50">0{i + 1}</span>
              <span className="italic transition-transform duration-500 group-hover:translate-x-2">{label}</span>
            </NavLink>
          ))}
        </div>
        <div className="container-px flex flex-wrap gap-x-6 gap-y-2 border-t border-ivory/10 py-6 text-xs uppercase tracking-[0.2em] text-linen/70">
          <a href={businessConfig.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
          <a href={`https://wa.me/${businessConfig.whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={`tel:${businessConfig.phone.replace(/\s/g, "")}`}>{businessConfig.phone}</a>
        </div>
      </div>
    </>
  );
}
