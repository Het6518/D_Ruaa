import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

for (const file of [".env", ".env.payment"]) {
  dotenv.config({ path: fileURLToPath(new URL(`../../${file}`, import.meta.url)) });
}
