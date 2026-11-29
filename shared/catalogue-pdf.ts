import type { Product } from "./product";

// D'Ruaa's six-page catalogue, pages 2–4 and 6. Car perfume blends share one SKU and price schedule.
type CatalogueRow = [slug: string, name: string, category: string, size: string, prices: [number, number, number], description: string, family?: string];
export const catalogueRows: CatalogueRow[] = [
  ["urli-designer-candle", "Urli", "candle", "", [280, 266, 238], "A designer candle with a customised fragrance."],
  ["rose-bouquet-candle", "Rose Bouquet", "candle", "60 GM", [250, 238, 213], "A 60 g scented candle with a customised fragrance."],
  ["latte-bliss-candle", "Latte Bliss", "candle", "180 GM", [650, 618, 553], "A 180 g scented candle with a customised fragrance."],
  ["luxe-teddy-jar-candle", "Luxe Teddy Jar", "candle", "180 GM", [650, 618, 553], "A 180 g jar candle with a customised fragrance."],
  ["dusk-and-spice-scented-candle", "Dusk and Spice", "candle", "180 GM", [650, 618, 553], "A 180 g scented candle with a customised fragrance."],
  ["heartfelt-glow-candle", "Heartfelt Glow", "candle", "180 GM", [499, 474, 424], "A 180 g scented candle with a customised fragrance."],
  ["peony-bloom-scented-candle", "Peony Bloom", "candle", "180 GM", [550, 523, 468], "A 180 g scented candle with a customised fragrance."],
  ["rose-bloom-candle", "Rose Bloom", "candle", "180 GM", [699, 664, 594], "A 180 g scented candle with a customised fragrance."],
  ["royal-oud-taskon-saffron-candle", "Royal Oud & Taskon Saffron", "candle", "180 GM", [799, 759, 679], "A 180 g candle with Royal Oud, Taskon Saffron, amber and citrus.", "Woody & spiced"],
  ["mandala-art-candle", "Mandala Art Candle", "candle", "", [300, 285, 255], "A decorative scented candle with a customised fragrance."],
  ["candle-jar", "Candle Jar", "candle", "180 GM", [749, 712, 637], "A 180 g candle jar with a customised fragrance."],
  ["wardrobe-sachets", "Wardrobe Sachets", "fragrance", "", [200, 190, 170], "Customised fragrance wax sachets for wardrobes and enclosed spaces."],
  ["car-fragrances-10ml", "Car Perfumes", "fragrance", "10 ML", [250, 238, 213], "Hanging 10 ml car perfumes available in seven signature blends.", "Assorted"],
  ["bunakawa-home-diffuser", "Bunakawa Home Diffuser", "fragrance", "50 ML", [640, 608, 544], "A 50 ml diffuser with chocolate, café coffee and vanilla.", "Gourmand"],
  ["customised-home-diffuser", "Customised Home Diffuser", "fragrance", "50 ML", [640, 608, 544], "A 50 ml home diffuser with a customised fragrance."],
  ["spray-electric-diffuser", "Spray Electric Diffuser", "fragrance", "", [800, 760, 680], "An electric diffuser for a customised home fragrance.", "Home Diffuser"],
];

export const giftHamper: Product = {
  id: "gift-hampers",
  slug: "gift-hampers",
  name: "Gift Hampers",
  category: "gifting",
  shortDescription: "Curated fragrances for celebrations and thoughtful gifting, tailored to your budget.",
  description: "Enquire about personalised labels, custom fragrances and gifts for events, weddings or corporate occasions. The catalogue requests at least 15 days' notice for bulk orders.",
  images: [],
};

// Photos identified by their captions on pages 4 and 5.
const photoNames: Readonly<Record<string, readonly string[] | undefined>> = {
  "car-fragrances-10ml": ["car-perfume-collection", "car-perfume", "radiant-oud"],
  "peony-bloom-scented-candle": ["peony-bloom"],
  "wardrobe-sachets": ["wardrobe-sachet", "wardrobe-sachet-floral"],
  "bunakawa-home-diffuser": ["bunakawa-diffuser"],
  "spray-electric-diffuser": ["electric-diffuser"],
  "latte-bliss-candle": ["latte-bliss"],
  "rose-bouquet-candle": ["rose-bouquet"],
  "heartfelt-glow-candle": ["heartfelt-glow"],
  "luxe-teddy-jar-candle": ["luxe-teddy-jar"],
  "urli-designer-candle": ["urli"],
  "dusk-and-spice-scented-candle": ["dusk-and-spice"],
};

export function cataloguePhotoPaths(slug: string) {
  return photoNames[slug]?.map((name) => `/catalogue/${name}.jpg`);
}

export function cataloguePriceLines([mrp, bulk20, bulk51]: CatalogueRow[4]) {
  return [`MRP Rs. ${mrp}`, `Bulk 20-50 qty Rs. ${bulk20}`, `Bulk above 50 qty Rs. ${bulk51}`];
}
