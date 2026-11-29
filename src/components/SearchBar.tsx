import { Search, X } from "lucide-react";

export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative block">
      <label htmlFor="catalogue-search" className="sr-only">Search products</label>
      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted" size={16} />
      <input id="catalogue-search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by name, note or mood…"
        className="w-full rounded-full border border-border bg-ivory py-3.5 pl-12 pr-11 text-sm transition-colors placeholder:text-muted/70 focus:border-clay"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-muted hover:text-charcoal" aria-label="Clear search">
          <X size={13} />
        </button>
      )}
    </div>
  );
}
