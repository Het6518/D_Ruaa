
import { ArrowUpRight, ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCatalogue } from "../context/CatalogueContext";
import { useCart } from "../context/CartContext";
import { businessConfig } from "../data/config";

const pages = [
  ["Shop by Mood", "/moods"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
const whatsapp = `https://wa.me/${businessConfig.whatsappNumber}`;

function CatalogueMenu({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { categories } = useCatalogue();
  const { pathname, search } = useLocation();
  const selected = new URLSearchParams(search).get("category");
  const details = useRef<HTMLDetailsElement>(null);

  function close() {
    if (details.current) details.current.open = false;
  }

  return (
    <details
      ref={details}
      className="group relative"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.stopPropagation();
          close();
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary className={mobile
        ? "flex cursor-pointer list-none items-center justify-between border-b border-ivory/15 py-3 font-display text-4xl [&::-webkit-details-marker]:hidden"
        : `flex cursor-pointer list-none items-center gap-1 py-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-clay [&::-webkit-details-marker]:hidden ${pathname === "/catalogue" ? "text-clay" : ""}`}>
        Catalogue <ChevronDown size={mobile ? 20 : 14} className="group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className={mobile
        ? "grid gap-1 border-b border-ivory/15 py-2 pl-4"
        : "absolute left-0 top-full grid max-h-[60vh] min-w-52 gap-1 overflow-y-auto rounded-2xl border border-border bg-ivory p-2 shadow-soft"}>
        {[{ slug: "", name: "All products" }, ...categories].map(({ slug, name }) => (
          <li key={slug}>
            <Link
              to={slug ? `/catalogue?category=${encodeURIComponent(slug)}` : "/catalogue"}
              aria-current={pathname === "/catalogue" && selected === (slug || null) ? "page" : undefined}
              onClick={() => { close(); onNavigate?.(); }}
              className={mobile
                ? "block break-words rounded-lg px-3 py-2 text-base hover:bg-ivory/10 aria-[current=page]:font-bold"
                : "block break-words rounded-lg px-3 py-2 text-sm hover:bg-cream aria-[current=page]:font-bold aria-[current=page]:text-clay"}
            >{name}</Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Navbar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  const { count, openCart } = useCart();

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
          <div className="hidden items-center gap-4 lg:flex xl:gap-7">
            <CatalogueMenu />
            {pages.map(([label, href]) => <NavLink key={href} to={href} className={navClass}>{label}</NavLink>)}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openCart} className="icon-ring relative" aria-label={`Open cart, ${count} items`} aria-haspopup="dialog">
              <ShoppingBag size={18} />
              {count > 0 && <span aria-hidden="true" className="absolute -right-2 -top-2 rounded-full bg-clay px-1.5 py-0.5 text-[10px] font-semibold text-ivory">{count}</span>}
            </button>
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
            <NavLink to="/" end onClick={() => dialog.current?.close()} className="flex items-center justify-between border-b border-ivory/15 py-3 font-display text-4xl">Home <ArrowUpRight size={17} aria-hidden="true" /></NavLink>
            <CatalogueMenu onNavigate={() => dialog.current?.close()} mobile />
            {pages.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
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
