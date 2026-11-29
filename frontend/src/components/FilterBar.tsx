import type { Category } from "../types/product";

type Props = {
  category: string;
  categories: Category[];
  family: string;
  families: string[];
  onCategory: (value: string) => void;
  onFamily: (value: string) => void;
};

export function FilterBar({ category, categories, family, families, onCategory, onFamily }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label>
        <span className="sr-only">Category</span>
        <select value={category} onChange={(event) => onCategory(event.target.value)} className="rounded-full border border-border bg-ivory px-4 py-2.5 text-sm">
          <option value="all">All categories</option>
          {category !== "all" && !categories.some(({ slug }) => slug === category) && <option value={category}>{category}</option>}
          {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </label>
      {families.length > 0 && (
        <label>
          <span className="sr-only">Fragrance family</span>
          <select value={family} onChange={(event) => onFamily(event.target.value)} className="rounded-full border border-border bg-ivory px-4 py-2.5 text-sm">
            <option value="all">All families</option>
            {families.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
