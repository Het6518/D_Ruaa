export const errorHandler = (err, req, res, next) => {
  if (!err.status || err.status >= 500) console.error("Backend error", err.code ?? err.name);

  // Prisma unique constraint violation
  if (err.code === "P2002") {
    const field = err.meta?.target?.[0] || "field";
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  // Prisma record not found
  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: req.method === "PUT" ? "This product changed. Reload it before applying your edits." : "The requested record was not found.",
    });
  }

  // Validation errors
  if (err.name === "ZodError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode >= 500 ? "The API is temporarily unavailable." : err.message;

  res.status(statusCode).json({
    success: false,
    message,

  });
};
