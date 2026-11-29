import app from "./app.js";
import prisma from "./config/prisma.js";

const port = Number(process.env.PORT ?? 5000);
const host = process.env.CHECKOUT_HOST ?? "127.0.0.1";
await prisma.$connect();
const server = app.listen(port, host, () => console.log(`D'Ruaa API listening on http://${host}:${port}`));

process.on("SIGTERM", () => server.close(() => void prisma.$disconnect()));
