import { ChevronDown } from "lucide-react";
import type { ProductCategory } from "../types/product";

type Props = { category: string; family: string; families: string[]; onCategory: (value: string) => void; onFamily: (value: string) => void; showCategories?: boolean };
const categories: Array<[string, string]> = [["all", "All"], ["fragrance", "Fragrances"], ["candle", "Candles"]];

export function FilterBar({ category, family, families, onCategory, onFamily, showCategories = true }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {showCategories && (
        <div className="flex rounded-full border border-border bg-ivory p-1">
          {categories.map(([value, label]) => (
            <button
              key={value}
              onClick={() => onCategory(value as ProductCategory | "all")}
              className={`rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all duration-500 ${category === value ? "bg-charcoal text-ivory shadow-soft" : "text-muted hover:text-charcoal"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {families.length > 0 && (
        <label className="relative">
          <span className="sr-only">Fragrance family</span>
          <select
            value={family}
            onChange={(event) => onFamily(event.target.value)}
            className="appearance-none rounded-full border border-border bg-ivory py-3 pl-5 pr-11 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal focus:border-clay focus:outline-none"
          >
            <option value="all">All families</option>
            {families.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
        </label>
      )}
    </div>
  );
}
