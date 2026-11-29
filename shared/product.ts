export type ProductCategory = string;
export type Category = { slug: ProductCategory; name: string };

export type ProductNotes = {
  top?: string[];
  heart?: string[];
  base?: string[];
};
//notes
export type Product = {
  id: string;
  slug: string;
  name: string;
  price?: number;
  stock?: number;
  updatedAt?: string;
  imageUrl?: string;
  isActive?: boolean;
  size?: string;
  fragrance?: string;
  ingredients?: string;
  category: ProductCategory;
  categoryName?: string;
  shortDescription: string;
  description?: string;
  fragranceFamily?: string;
  profile?: string[];
  notes?: ProductNotes;
  sizes?: string[];
  variants?: string[]; // selectable options, e.g. fragrance blends, chosen when adding to cart
  applications?: string[];
  usageInfo?: string;
  burnTime?: string;
  waxType?: string;
  images: string[];
  featured?: boolean;
};
