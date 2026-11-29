import { createHash } from "node:crypto";

export async function uploadProductImage(req, res) {
  const image = req.body;
  const mime = req.get("content-type");
  if (!Buffer.isBuffer(image) || image.length < 12) return res.status(400).json({ message: "Choose a JPEG, PNG or WebP image." });
  const jpeg = mime === "image/jpeg" && image.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const png = mime === "image/png" && image.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  const webp = mime === "image/webp" && image.toString("ascii", 0, 4) === "RIFF" && image.toString("ascii", 8, 12) === "WEBP";
  if (!jpeg && !png && !webp) return res.status(400).json({ message: "Choose a JPEG, PNG or WebP image." });

  let credentials;
  try { credentials = new URL(process.env.CLOUDINARY_URL); } catch { /* configured on the server */ }
  if (credentials?.protocol !== "cloudinary:" || !credentials.username || !credentials.password || !/^[a-z0-9_-]+$/i.test(credentials.hostname)) {
    return res.status(503).json({ message: "Cloudinary uploads are not configured." });
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = "druaa/products";
  const signature = createHash("sha256").update(`folder=${folder}&timestamp=${timestamp}${decodeURIComponent(credentials.password)}`).digest("hex");
  const body = new FormData();
  body.append("file", new Blob([image], { type: mime }), `product.${mime.split("/")[1]}`);
  body.append("api_key", decodeURIComponent(credentials.username));
  body.append("folder", folder);
  body.append("timestamp", timestamp);
  body.append("signature", signature);

  try {
    const upload = await fetch(`https://api.cloudinary.com/v1_1/${credentials.hostname}/image/upload`, {
      method: "POST", body, signal: AbortSignal.timeout(20_000),
    });
    const result = await upload.json();
    if (upload.ok && /^https:\/\/res\.cloudinary\.com\//.test(result.secure_url)) {
      return res.status(201).json({ url: result.secure_url });
    }
  } catch { /* Do not return provider configuration or request details. */ }
  return res.status(502).json({ message: "The image could not be uploaded to Cloudinary. Check the backend configuration and try again." });
}
