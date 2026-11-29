import prisma from "../config/prisma.js";
import { generateSlug } from "../utils/slug.js";
import { productSchema, productStatusSchema } from "../validators/product.validator.js";

// Helper to format product data for client response
const formatProduct = (product, withPlaceholder = false) => {
  if (!product) return null;
  const images = product.images && product.images.length > 0
    ? product.images.map((img) => img.url)
    : product.imageUrl
    ? [product.imageUrl]
    : [];

  const { categoryInfo, ...fields } = product;
  return {
    ...fields,
    categoryName: categoryInfo?.name,
    sizes: Array.isArray(product.sizes) ? product.sizes : product.size ? [product.size] : [],
    variants: Array.isArray(product.variants) ? product.variants : [],
    profile: Array.isArray(product.profile) ? product.profile : [],
    applications: Array.isArray(product.applications) ? product.applications : [],
    notes: product.notes && typeof product.notes === "object" && !Array.isArray(product.notes) ? product.notes : null,
    shortDescription: product.shortDescription ?? "",
    description: product.description ?? "",
    images: images.length || !withPlaceholder ? images : ["/logo.jpeg"],
  };
};

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

export const getPublicProducts = async (req, res, next) => {
  try {
    const { category, featured, search } = req.query;

    const where = {
      isActive: true,
    };

    if (typeof category === "string" && category) {
      where.category = category;
    }

    if (featured !== undefined) {
      where.featured = featured === "true";
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { fragranceFamily: { contains: search, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        categoryInfo: { select: { name: true } },
        images: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      data: products.map((product) => formatProduct(product, true)),
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProductBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findFirst({
      where: {
        slug,
        isActive: true,
      },
      include: {
        categoryInfo: { select: { name: true } },
        images: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatProduct(product, true),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ADMIN ENDPOINTS
// ==========================================

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalProducts, activeProducts, featuredProducts, fragrances, candles, outOfStock] =
      await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { isActive: true } }),
        prisma.product.count({ where: { featured: true } }),
        prisma.product.count({ where: { category: "fragrance" } }),
        prisma.product.count({ where: { category: "candle" } }),
        prisma.product.count({ where: { stock: 0 } }),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        featuredProducts,
        fragrances,
        candles,
        outOfStock,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProducts = async (req, res, next) => {
  try {
    const { category, search, status, sort = "desc" } = req.query;

    const where = {};

    if (typeof category === "string" && category) {
      where.category = category;
    }

    if (status === "active") {
      where.isActive = true;
    } else if (status === "inactive") {
      where.isActive = false;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { fragranceFamily: { contains: search, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        categoryInfo: { select: { name: true } },
        images: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: sort === "asc" ? "asc" : "desc" },
    });

    return res.status(200).json({
      success: true,
      data: products.map((product) => formatProduct(product)),
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        categoryInfo: { select: { name: true } },
        images: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const validatedData = productSchema.parse(req.body);
    if (!await prisma.category.findUnique({ where: { slug: validatedData.category } })) {
      return res.status(400).json({ message: "Select a category from the catalogue." });
    }

    // Generate unique slug
    let baseSlug = validatedData.slug ? generateSlug(validatedData.slug) : generateSlug(validatedData.name);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Extract image list
    const imageList = Array.isArray(validatedData.images) && validatedData.images.length > 0
      ? validatedData.images.filter(Boolean)
      : validatedData.imageUrl
      ? [validatedData.imageUrl]
      : [];

    const primaryImageUrl = imageList[0] || validatedData.imageUrl || null;

    const product = await prisma.product.create({
      data: {
        name: validatedData.name,
        slug,
        shortDescription: validatedData.shortDescription || null,
        description: validatedData.description || null,
        price: validatedData.price,
        category: validatedData.category,
        stock: validatedData.stock,
        size: validatedData.size || null,
        sizes: validatedData.sizes || null,
        variants: validatedData.variants ?? [],
        fragrance: validatedData.fragrance || null,
        fragranceFamily: validatedData.fragranceFamily || null,
        ingredients: validatedData.ingredients || null,
        profile: validatedData.profile || null,
        notes: validatedData.notes || null,
        applications: validatedData.applications || null,
        usageInfo: validatedData.usageInfo || null,
        burnTime: validatedData.burnTime || null,
        waxType: validatedData.waxType || null,
        imageUrl: primaryImageUrl,
        featured: validatedData.featured,
        isActive: validatedData.isActive,
        images: {
          create: imageList.map((url) => ({
            url,
            altText: `${validatedData.name} image`,
          })),
        },
      },
      include: {
        categoryInfo: { select: { name: true } },
        images: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: formatProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validatedData = productSchema.parse(req.body);
    if (!await prisma.category.findUnique({ where: { slug: validatedData.category } })) {
      return res.status(400).json({ message: "Select a category from the catalogue." });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Handle slug update if provided and different
    let slug = existingProduct.slug;
    if (validatedData.slug && validatedData.slug !== existingProduct.slug) {
      let baseSlug = generateSlug(validatedData.slug);
      slug = baseSlug;
      let counter = 1;
      while (true) {
        const check = await prisma.product.findUnique({ where: { slug } });
        if (!check || check.id === id) break;
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    // Extract image list
    const imageList = Array.isArray(validatedData.images) && validatedData.images.length > 0
      ? validatedData.images.filter(Boolean)
      : validatedData.imageUrl
      ? [validatedData.imageUrl]
      : [];

    const replaceImages = Array.isArray(validatedData.images) || Boolean(validatedData.imageUrl);
    const primaryImageUrl = replaceImages ? (imageList[0] ?? null) : existingProduct.imageUrl;

    const updatedProduct = await prisma.product.update({
      where: { id, updatedAt: validatedData.updatedAt ? new Date(validatedData.updatedAt) : existingProduct.updatedAt },
      data: {
        name: validatedData.name,
        slug,
        shortDescription: validatedData.shortDescription || null,
        description: validatedData.description || null,
        price: validatedData.price,
        category: validatedData.category,
        stock: validatedData.stock,
        size: validatedData.size || null,
        sizes: validatedData.sizes || null,
        variants: validatedData.variants ?? [],
        fragrance: validatedData.fragrance || null,
        fragranceFamily: validatedData.fragranceFamily || null,
        ingredients: validatedData.ingredients || null,
        profile: validatedData.profile || null,
        notes: validatedData.notes || null,
        applications: validatedData.applications || null,
        usageInfo: validatedData.usageInfo || null,
        burnTime: validatedData.burnTime || null,
        waxType: validatedData.waxType || null,
        imageUrl: primaryImageUrl,
        featured: validatedData.featured,
        isActive: validatedData.isActive,
        ...(replaceImages && {
          images: {
            deleteMany: {},
            create: imageList.map((url) => ({
              url,
              altText: `${validatedData.name} image`,
            })),
          },
        }),
      },
      include: {
        categoryInfo: { select: { name: true } },
        images: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: formatProduct(updatedProduct),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await prisma.product.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: `Product "${existingProduct.name}" deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validatedData = productStatusSchema.parse(req.body);

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const updatedProduct = await prisma.product.update({
      where: { id, updatedAt: validatedData.updatedAt ? new Date(validatedData.updatedAt) : existingProduct.updatedAt },
      data: validatedData,
      include: {
        categoryInfo: { select: { name: true } },
        images: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Product status updated successfully.",
      data: formatProduct(updatedProduct),
    });
  } catch (error) {
    next(error);
  }
};
