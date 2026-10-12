import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export function CategoryCard({ title, text, image, href, count, number }: { title: string; text: string; image: string; href: string; count?: number; number?: string }) {
  return (
    <Link to={href} className="group relative block overflow-hidden rounded-t-[999px] bg-charcoal">
      <img src={image} alt={title} loading="lazy" className="zoom-img aspect-[3/4] w-full object-cover opacity-90 sm:aspect-[4/5]" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center p-8 text-center text-ivory sm:p-12">
        {number && <span className="font-display text-lg italic text-linen/80">{number}</span>}
        <h3 className="mt-2 font-display text-5xl font-medium leading-none sm:text-6xl">{title}</h3>
        <p className="mt-5 max-w-sm text-sm leading-7 text-linen/85">{text}</p>
        <span className="mt-8 inline-flex items-center gap-3 rounded-full border border-ivory/35 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] transition-all duration-500 group-hover:border-ivory group-hover:bg-ivory group-hover:text-charcoal">
          Explore{count !== undefined ? ` ${count} pieces` : ""} <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:rotate-45" />
        </span>
      </div>
    </Link>
  );
}
