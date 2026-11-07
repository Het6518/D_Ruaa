import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const navItems = [
  ["Home", "/"], ["Catalogue", "/catalogue"], ["Fragrances", "/fragrances"], ["Candles", "/candles"], ["Shop by Mood", "/moods"], ["About", "/about"], ["Contact", "/contact"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { count, openCart } = useCart();
  const navClass = ({ isActive }: { isActive: boolean }) => `whitespace-nowrap text-sm font-medium transition hover:text-clay ${isActive ? "text-clay" : "text-charcoal"}`;
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-ivory/95 backdrop-blur">
      <nav className="container-px mx-auto flex max-w-7xl items-center justify-between py-3">
        <Link to="/" className="flex items-center gap-3.5 group" onClick={() => setOpen(false)}>
          <img
            src="/logo.jpeg"
            alt="Fragrances by D'Ruaa Logo"
            className="w-11 h-11 object-contain rounded-full border border-border/80 shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col justify-center font-display font-bold leading-tight tracking-wide text-charcoal">
            <span className="text-xl sm:text-2xl leading-none">Fragrances</span>
            <span className="text-[10px] sm:text-xs tracking-[0.2em] font-normal text-muted mt-0.5">by D'Ruaa</span>
          </div>
        </Link>
        <div className="hidden gap-5 lg:flex xl:gap-7">
          {navItems.map(([label, href]) => <NavLink key={href} to={href} className={navClass}>{label}</NavLink>)}
        </div>
        <div className="flex items-center gap-3">
          <Link to="/contact" className="hidden rounded-full bg-charcoal px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-cocoa focus-visible:ring-2 focus-visible:ring-clay xl:inline-flex">Enquire Now</Link>
          <button className="relative rounded-full border border-border p-3 transition hover:border-clay" onClick={openCart} aria-label={`Open cart, ${count} items`}>
            <ShoppingBag size={20} />
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-ivory">{count}</span>}
          </button>
          <button className="rounded-full border border-border p-3 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle navigation">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="container-px border-t border-border bg-ivory py-5 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col  gap-4">
            {navItems.map(([label, href]) => <NavLink key={href} to={href} className={navClass} onClick={() => setOpen(false)}>{label}</NavLink>)}
            <Link to="/contact" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-charcoal px-5 py-3 text-center text-sm font-semibold text-ivory">Enquire Now</Link>
          </div>
        </div>
      )}
    </header>
  );
}
