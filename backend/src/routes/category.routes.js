import { Router } from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

export const categories = Router();

categories.get("/", async (_req, res, next) => {
  try {
    const data = await prisma.category.findMany({ orderBy: [{ name: "asc" }, { slug: "asc" }] });
    res.set("Cache-Control", "no-store").json({ data });
  } catch (error) {
    next(error);
  }
});

categories.post("/", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { name } = z.object({ name: z.string().trim().min(2).max(80) }).parse(req.body);
    const slug = name.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === "all") {
      return res.status(400).json({ message: "Choose a category name that contains letters or numbers and is different from All." });
    }
    const data = await prisma.category.create({ data: { slug, name } });
    res.status(201).json({ data });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "A category with that name already exists." });
    next(error);
  }
});
