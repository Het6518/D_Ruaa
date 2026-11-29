BEGIN;

CREATE TABLE "Category" (
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("slug")
);

INSERT INTO "Category" ("slug", "name")
VALUES ('fragrance', 'Fragrances'), ('candle', 'Candles');

INSERT INTO "Category" ("slug", "name")
SELECT DISTINCT "category", initcap(replace("category", '-', ' '))
FROM "Product"
ON CONFLICT ("slug") DO NOTHING;

ALTER TABLE "Product" ADD CONSTRAINT "Product_category_fkey"
  FOREIGN KEY ("category") REFERENCES "Category"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
