
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export function CategoryCard({ title, text, image, href, count }: { title: string; text: string; image: string; href: string; count?: number }) {
  return (
    <Link to={href} className="group grid h-full gap-5 border-b border-border pb-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:items-end">
      <div className="photo-frame">
        <img src={image} alt="" loading="lazy" className="zoom-img aspect-[4/5] w-full object-cover" />
      </div>
      <div className="pb-1">
        {count !== undefined && <p className="eyebrow-plain">{count} {count === 1 ? "piece" : "pieces"}</p>}
        <h3 className="mt-2 font-display text-4xl font-medium leading-none lg:text-5xl">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
        <span className="link-line mt-4 text-xs font-semibold uppercase tracking-widest text-clay">Explore <ArrowUpRight size={15} /></span>
      </div>
    </Link>
  );
}
