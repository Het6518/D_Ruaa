
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { paymentStore } from "./src/config/payment-store.mjs";
import { isPurchasable, MAX_LINE_QUANTITY, unitPriceFor } from "../shared/pricing.ts";

const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const paymentPattern = /^pay_[a-zA-Z0-9]{1,80}$/;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function signatureMatches(raw, signature, secret) {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(raw).digest(), Buffer.from(signature, "hex"));
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 32_768) throw new HttpError(413, "This request is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseJson(raw) {
  try {
    const data = JSON.parse(raw.toString("utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new HttpError(400, "Invalid request.");
  }
}

async function priceItems(items, store) {
  if (!Array.isArray(items) || !items.length || items.length > 40) throw new HttpError(400, "Check the items in your cart.");
  const ids = [...new Set(items.map((item) => item?.productId).filter((id) => typeof id === "string"))];
  const products = await store.products(ids);
  const totals = new Map();
  const seen = new Set();
  const valid = items.map((item) => {
    const product = products.find(({ id }) => id === item?.productId);
    const variant = item?.variant ?? "";
    const quantity = item?.quantity;
    if (!product || !isPurchasable(product) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_LINE_QUANTITY ||
        (product.variants?.length ? !product.variants.includes(variant) : variant !== "")) {
      throw new HttpError(400, "A cart item is no longer available. Review your cart.");
    }
    const key = JSON.stringify([product.id, variant]);
    if (seen.has(key)) throw new HttpError(400, "A cart item is duplicated.");
    seen.add(key);
    totals.set(product.id, (totals.get(product.id) ?? 0) + quantity);
    return { product, variant, quantity };
  });
  for (const { product } of valid) {
    if (product.stock < totals.get(product.id)) throw new HttpError(409, `${product.name} has only ${product.stock} in stock. Update your cart.`);
  }
  return valid.map(({ product, variant, quantity }) => {
    const unitPaise = Math.round(unitPriceFor(product, totals.get(product.id)) * 100);
    return { productId: product.id, name: product.name, variant, quantity, unitPaise, linePaise: unitPaise * quantity };
  });
}

function validateCustomer(input) {
  const fields = { name: 100, phone: 25, email: 150, address: 400, city: 100, state: 100, pincode: 6, notes: 500 };
  const customer = Object.fromEntries(Object.entries(fields).map(([field, max]) => {
    const value = typeof input?.[field] === "string" ? input[field].trim() : "";
    if (value.length > max) throw new HttpError(400, "A delivery field is too long.");
    return [field, value];
  }));
  if (!customer.name || !customer.address || !customer.city || !customer.state ||
      !/^(?:\+?91)?[6-9]\d{9}$/.test(customer.phone.replace(/[\s()-]/g, "")) || !/^[1-9]\d{5}$/.test(customer.pincode) ||
      (customer.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email))) {
    throw new HttpError(400, "Check your delivery address, Indian mobile number, email and PIN code.");
  }
  return customer;
}

export function createPaymentHandler(env = process.env, transport = fetch, store = paymentStore) {
  const key = env.RAZORPAY_KEY_ID ?? "";
  const secret = env.RAZORPAY_KEY_SECRET ?? "";
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET ?? "";
  const shipping = /^\d+$/.test(env.CHECKOUT_SHIPPING_PAISE ?? "") ? Number(env.CHECKOUT_SHIPPING_PAISE) : null;
  const mode = key.startsWith("rzp_live_") ? "live" : "test";
  const enabled = Boolean(secret && Number.isSafeInteger(shipping) && shipping <= 100_000 &&
    (key.startsWith("rzp_test_") || (mode === "live" && env.CHECKOUT_ENABLE_LIVE === "true" && webhookSecret)));
  const pendingCreates = new Map();
  const origins = new Set((env.STOREFRONT_ORIGINS ?? "").split(",").map((value) => value.trim()).filter(Boolean));

  async function razorpay(path, payload) {
    const response = await transport(`https://api.razorpay.com/v1${path}`, {
      method: payload ? "POST" : "GET",
      headers: { Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64"), "Content-Type": "application/json" },
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    if (!response?.ok) throw new HttpError(502, "Razorpay is temporarily unavailable. Try again shortly.");
    return response.json();
  }

  function serialize(order) {
    return {
      id: order.id, items: order.items, shipping: order.shipping, subtotal: order.subtotal, amount: order.amount,
      status: order.payment_id ? "paid" : "pending", paymentId: order.payment_id, mode: order.key_id.startsWith("rzp_live_") ? "live" : "test",
      inventoryIssue: Boolean(order.inventoryIssue),
      checkout: enabled && !order.payment_id && order.key_id === key ? { key, gatewayId: order.gateway_id } : null,
    };
  }

  async function recordCapture(order, payment) {
    if (payment?.status === "captured" && payment.currency === "INR" && payment.amount === order.amount &&
        payment.order_id === order.gateway_id && paymentPattern.test(payment.id)) {
      return store.capture(order, payment.id);
    }
    return order;
  }

  async function createOrder(body) {
    if (!enabled) throw new HttpError(503, "Online payments are currently unavailable.");
    if (typeof body.id !== "string" || !uuidPattern.test(body.id)) throw new HttpError(400, "Invalid order reference.");
    const customer = validateCustomer(body.customer);
    let order = await store.lookup(body.id);
    if (order) {
      const matchesItems = Array.isArray(body.items) && body.items.length === order.items.length &&
        order.items.every((item) => body.items.some((input) =>
          input?.productId === item.productId && (input.variant ?? "") === item.variant && input.quantity === item.quantity));
      const originalFingerprint = createHash("sha256").update(JSON.stringify([order.items, customer, order.shipping, order.key_id])).digest("hex");
      if (!matchesItems || originalFingerprint !== order.fingerprint ||
          body.expectedSubtotal !== order.subtotal || body.expectedShipping !== order.shipping) {
        throw new HttpError(409, "This order reference is already in use.");
      }
      return serialize(order);
    }
    const items = await priceItems(body.items, store);
    const subtotal = items.reduce((sum, item) => sum + item.linePaise, 0);
    const amount = subtotal + shipping;
    const fingerprint = createHash("sha256").update(JSON.stringify([items, customer, shipping, key])).digest("hex");
    if (subtotal !== body.expectedSubtotal || shipping !== body.expectedShipping) {
      throw new HttpError(409, "The price changed. Refresh checkout to review your total.");
    }
    if (!Number.isSafeInteger(amount) || amount < 100 || amount > 2_147_483_647) {
      throw new HttpError(400, "The order total is outside the online checkout limits. Contact us to place this order.");
    }
    if (!order) {
      if (!pendingCreates.has(body.id)) {
        const create = (async () => {
          const gateway = await razorpay("/orders", { amount, currency: "INR", receipt: body.id });
          if (!/^order_[a-zA-Z0-9]+$/.test(gateway.id) || gateway.amount !== amount || gateway.currency !== "INR") {
            throw new HttpError(502, "Razorpay returned an invalid order.");
          }
          return store.create({ id: body.id, fingerprint, gateway_id: gateway.id, key_id: key, mode, items, customer, subtotal, shipping, amount });
        })().finally(() => pendingCreates.delete(body.id));
        pendingCreates.set(body.id, create);
      }
      order = await pendingCreates.get(body.id);
    }
    if (order.fingerprint !== fingerprint) throw new HttpError(409, "This order reference is already in use.");
    return serialize(order);
  }

  async function api(request, pathname) {
    if (pathname === "/api/payments/config" && request.method === "GET") return { enabled, shipping: enabled ? shipping : null, mode };
    if (pathname === "/api/payments/orders" && request.method === "POST") return createOrder(parseJson(await readBody(request)));
    if (pathname === "/api/payments/webhook" && request.method === "POST") {
      const raw = await readBody(request);
      if (!webhookSecret || !signatureMatches(raw, request.headers["x-razorpay-signature"], webhookSecret)) {
        throw new HttpError(401, "Invalid webhook signature.");
      }
      const event = parseJson(raw);
      if (event.event === "payment.captured") {
        const payment = event.payload?.payment?.entity;
        const order = await store.byGateway(payment?.order_id ?? "");
        if (order?.mode === mode) await recordCapture(order, payment);
      }
      return { received: true };
    }
    const route = pathname.match(/^\/api\/payments\/orders\/([\da-f-]+)(\/verify)?$/i);
    if (!route || !uuidPattern.test(route[1])) throw new HttpError(404, "Order not found.");
    let order = await store.lookup(route[1]);
    if (!order) throw new HttpError(404, "Order not found.");

    if (route[2] && request.method === "POST") {
      const body = parseJson(await readBody(request));
      if (!enabled || order.key_id !== key || body.razorpay_order_id !== order.gateway_id ||
          typeof body.razorpay_payment_id !== "string" || !paymentPattern.test(body.razorpay_payment_id) ||
          !signatureMatches(`${order.gateway_id}|${body.razorpay_payment_id}`, body.razorpay_signature, secret)) {
        throw new HttpError(400, "This payment could not be verified. Check your order status before trying again.");
      }
      if (!order.payment_id) order = await recordCapture(order, await razorpay(`/payments/${body.razorpay_payment_id}`));
      return serialize(order);
    }
    if (!route[2] && request.method === "GET") {
      if (!order.payment_id && enabled && order.key_id === key) {
        const payments = await razorpay(`/orders/${order.gateway_id}/payments`);
        for (const payment of payments.items ?? []) order = await recordCapture(order, payment);
      }
      return serialize(order);
    }
    throw new HttpError(405, "Method not allowed.");
  }

  return async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "same-origin");
    try {
      const { pathname } = new URL(request.url, "http://localhost");
      const origin = request.headers.origin;
      if (origins.has(origin)) {
        response.setHeader("Vary", "Origin");
        response.setHeader("Access-Control-Allow-Origin", origin);
        if (request.method === "OPTIONS") {
          response.writeHead(204, { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" });
          return response.end();
        }
      } else if (origin && request.headers["sec-fetch-site"] === "cross-site" && !response.hasHeader("Access-Control-Allow-Origin")) {
        throw new HttpError(403, "This storefront origin is not allowed.");
      }
      const result = await api(request, pathname);
      response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify(result));
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify({ error: status === 500 ? "An unexpected checkout error occurred. Try again shortly." : error.message }));
    }
  };
}
