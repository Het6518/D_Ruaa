import "../src/config/env.js";
import bcrypt from "bcryptjs";
import { cataloguePhotoPaths, cataloguePriceLines, catalogueRows, giftHamper } from "../../shared/catalogue-pdf.ts";
import { products } from "../../shared/products.ts";
import prisma from "../src/config/prisma.js";

const photosOnly = process.argv.includes("--photos-only");

async function fillMissingPhotos(tx, slug, images) {
  if (!images.length) return;
  const filled = await tx.product.updateMany({
    where: { slug, imageUrl: null, images: { none: {} } },
    data: { imageUrl: images[0] },
  });
  if (!filled.count) return;
  const product = await tx.product.findUniqueOrThrow({
    where: { slug },
    select: { id: true },
  });
  await tx.productImage.createMany({ data: images.map((url) => ({ productId: product.id, url })) });
}

async function seedCatalogue() {
  const existingSeed = new Map(products.map((product) => [product.slug, product]));
  const entries = catalogueRows.map(([slug, name, category, size, prices, shortDescription, family]) => {
    const original = existingSeed.get(slug);
    return {
      ...original,
      id: original?.id ?? slug,
      slug,
      name: original?.name ?? name,
      category,
      price: prices[0],
      size: size || null,
      sizes: [...(size ? [size] : []), ...cataloguePriceLines(prices)],
      shortDescription: original?.shortDescription ?? shortDescription,
      fragranceFamily: original?.fragranceFamily ?? family ?? "Customised Fragrance",
      images: cataloguePhotoPaths(slug) ?? original?.images ?? [],
    };
  });
  entries.push({ ...giftHamper, price: 0 });

  await prisma.$transaction(async (tx) => {
    if (!photosOnly) {
      await tx.category.upsert({ where: { slug: "gifting" }, create: { slug: "gifting", name: "Gift Hampers" }, update: {} });
    }
    for (const { images, ...fields } of entries) {
      if (photosOnly) {
        await fillMissingPhotos(tx, fields.slug, images);
        continue;
      }
      await tx.product.upsert({
        where: { slug: fields.slug },
        update: { price: fields.price, size: fields.size ?? null, sizes: fields.sizes ?? [] },
        create: {
          ...fields,
          stock: 0,
          imageUrl: images[0],
          images: { create: images.map((url) => ({ url })) },
        },
      });
      await fillMissingPhotos(tx, fields.slug, images);
    }
  }, { timeout: 30000 });
  console.log(photosOnly ? "Filled missing catalogue photos." : `Seeded ${entries.length} catalogue listings.`);
}

try {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "D'Ruaa Admin" } = process.env;
  if (!photosOnly && (ADMIN_EMAIL || ADMIN_PASSWORD)) {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 14) throw new Error("Set ADMIN_EMAIL and a password of at least 14 characters.");
    const email = ADMIN_EMAIL.toLowerCase().trim();
    const current = await prisma.user.findUnique({ where: { email } });
    if (current && current.role !== "ADMIN") throw new Error("The requested email belongs to a non-admin account.");
    if (!current) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await prisma.user.create({ data: { email, passwordHash, name: ADMIN_NAME, role: "ADMIN" } });
    }
  }

  await seedCatalogue();
} finally {
  await prisma.$disconnect();
}
