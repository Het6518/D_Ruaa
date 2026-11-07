export type MoodPick = { slug: string; variant?: string; why: string };
export type Mood = { id: string; label: string; tagline: string; description: string; image: string; picks: MoodPick[] };

// Each mood recommends products (and, for car fragrances, a specific blend) from products.ts by slug.
export const moods: Mood[] = [
  {
    id: "calm",
    label: "Calm & Relaxed",
    tagline: "Slow down, breathe in.",
    description: "Soft florals and gentle woods for quiet evenings, reading corners and unhurried mornings.",
    image: "/i5.jpeg",
    picks: [
      { slug: "car-fragrances-10ml", variant: "Florene", why: "Jasmine, ylang-ylang and sandalwood — a soothing floral drive." },
      { slug: "wardrobe-sachets", why: "A softly scented wardrobe that greets you every morning." },
      { slug: "spray-electric-diffuser", why: "A gentle mist to settle your bedroom or desk." },
    ],
  },
  {
    id: "romantic",
    label: "Romantic",
    tagline: "For moments worth remembering.",
    description: "Luminous white flowers and blooming petals for date nights, anniversaries and heartfelt gifts.",
    image: "/i9.jpeg",
    picks: [
      { slug: "peony-bloom-scented-candle", why: "A soft peony glow for intimate evenings." },
      { slug: "car-fragrances-10ml", variant: "Aurella", why: "Tuberose, jasmine and neroli — radiant and romantic." },
      { slug: "car-fragrances-10ml", variant: "Florene", why: "A tender floral with a warm sandalwood finish." },
    ],
  },
  {
    id: "fresh",
    label: "Fresh & Energised",
    tagline: "Clean air, clear mind.",
    description: "Bright citrus and aquatic notes to lift your energy on busy days and long commutes.",
    image: "/i3.jpeg",
    picks: [
      { slug: "car-fragrances-10ml", variant: "Ocean Breeze", why: "A crisp aquatic blend for every drive." },
      { slug: "car-fragrances-10ml", variant: "Zenou", why: "Lemongrass and lemon with a grounding touch of oud." },
      { slug: "spray-electric-diffuser", why: "Keep your workspace feeling fresh all day." },
    ],
  },
  {
    id: "cozy",
    label: "Cozy & Warm",
    tagline: "Wrap your space in warmth.",
    description: "Spice, amber and oud for rainy days, winter nights and the comfort of home.",
    image: "/i8.jpeg",
    picks: [
      { slug: "dusk-and-spice-scented-candle", why: "Clove, star anise and cinnamon bark by candlelight." },
      { slug: "car-fragrances-10ml", variant: "The Radiant Oud", why: "Bergamot, white royal oud and amber — rich and enveloping." },
      { slug: "scented-candle-customised-fragrance", why: "A candle blended to your own idea of comfort." },
    ],
  },
  {
    id: "festive",
    label: "Festive & Celebratory",
    tagline: "Light up the occasion.",
    description: "Decorative candles and opulent blends for Diwali, weddings, hampers and celebrations.",
    image: "/i7.jpeg",
    picks: [
      { slug: "urli-designer-candle", why: "Pearl and shimmer styling made for festive tables." },
      { slug: "dusk-and-spice-scented-candle", why: "Warm spice that fills the house with celebration." },
      { slug: "car-fragrances-10ml", variant: "The Radiant Oud", why: "An opulent gift that feels truly special." },
    ],
  },
  {
    id: "playful",
    label: "Sweet & Playful",
    tagline: "A little joy in every breath.",
    description: "Fruity, sweet and spirited scents that feel youthful, cheerful and fun.",
    image: "/i2.jpeg",
    picks: [
      { slug: "car-fragrances-10ml", variant: "Candy Eclat", why: "Strawberry, blackcurrant and vanilla — pure delight." },
      { slug: "car-fragrances-10ml", variant: "Carnivelle", why: "Pear, mint and cinnamon with a spirited twist." },
      { slug: "peony-bloom-scented-candle", why: "A pretty pink bloom that brightens any room." },
    ],
  },
];
