
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { businessConfig } from "../data/config";

const pages = [
  ["Catalogue", "/catalogue"],
  ["Fragrances", "/fragrances"],
  ["Candles", "/candles"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
const whatsapp = `https://wa.me/${businessConfig.whatsappNumber}`;

export function Navbar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `link-line py-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-clay ${isActive ? "nav-current text-clay" : ""}`;

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-3">Skip to content</a>
      <Link to="/contact" className="block bg-charcoal px-4 py-2 text-center text-[11px] font-medium tracking-wider text-linen hover:text-ivory">
        Bulk, corporate and custom gifting enquiries <ArrowUpRight size={12} className="ml-1 inline" aria-hidden="true" />
      </Link>
      <header className="sticky top-0 z-50 border-b border-border bg-ivory/95 backdrop-blur-lg">
        <nav aria-label="Main navigation" className="container-px editorial-shell flex min-h-[4.375rem] items-center justify-between gap-5">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Fragrances by D'Ruaa home">
            <img src="/logo.jpeg" alt="" className="h-10 w-10 rounded-full border border-border object-contain" />
            <span className="flex flex-col font-display leading-none">
              <span className="text-[1.8rem] font-semibold">D'Ruaa</span>
              <span className="mt-1 font-sans text-[9px] font-semibold uppercase tracking-[0.29em] text-muted">Fragrances</span>
            </span>
          </Link>
          <div className="hidden items-center gap-6 lg:flex xl:gap-9">
            {pages.map(([label, href]) => <NavLink key={href} to={href} className={navClass}>{label}</NavLink>)}
          </div>
          <div className="flex items-center gap-2">
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-dark hidden sm:inline-flex">Enquire <ArrowUpRight size={15} /></a>
            <button type="button" className="icon-ring lg:hidden" onClick={() => dialog.current?.showModal()} aria-label="Open navigation" aria-haspopup="dialog" aria-controls="mobile-navigation">
              <Menu size={19} />
            </button>
          </div>
        </nav>
      </header>

      <dialog id="mobile-navigation" ref={dialog} aria-label="Navigation" className="mobile-nav fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-charcoal text-ivory">
        <div className="container-px mx-auto flex min-h-full max-w-xl flex-col py-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-3xl font-semibold">D'Ruaa</span>
            <button type="button" autoFocus className="icon-ring border-ivory/30" onClick={() => dialog.current?.close()} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <nav aria-label="Mobile navigation" className="my-auto py-8">
            {[["Home", "/"], ...pages].map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/"}
                onClick={() => dialog.current?.close()}
                className={({ isActive }) => `flex items-center justify-between border-b border-ivory/15 py-3 font-display text-4xl ${isActive ? "italic text-linen" : "text-ivory"}`}
              >
                {label}<ArrowUpRight size={17} aria-hidden="true" />
              </NavLink>
            ))}
          </nav>
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-light self-start">Enquire on WhatsApp <ArrowUpRight size={15} /></a>
        </div>
      </dialog>
    </>
  );
}
