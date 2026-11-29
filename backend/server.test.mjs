
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { createPaymentHandler } from "./server.mjs";
import { createServer } from "node:http";
import { products } from "../shared/products.ts";

test("prices and confirms a Razorpay order on the server", async (t) => {
  const env = {
    RAZORPAY_KEY_ID: "rzp_test_example",
    RAZORPAY_KEY_SECRET: "fixture-checkout-key",
    RAZORPAY_WEBHOOK_SECRET: "fixture-webhook-key",
    CHECKOUT_SHIPPING_PAISE: "5000",
    STOREFRONT_ORIGINS: "https://d-ruaa-two.vercel.app",
  };
  const payment = {
    id: "pay_fixture", order_id: "order_fixture", amount: 481000, currency: "INR", status: "authorized",
  };
  let createCalls = 0;
  let stock = 30;
  const orders = new Map();
  const store = {
    products: async (ids) => products.filter(({ id }) => ids.includes(id)).map((product) => ({ ...product, stock })),
    lookup: async (id) => orders.get(id),
    byGateway: async (id) => [...orders.values()].find((order) => order.gateway_id === id),
    create: async (order) => { orders.set(order.id, order); return order; },
    capture: async (order, id) => { order.payment_id ??= id; return order; },
  };
  const transport = async (url, request) => {
    if (url.endsWith("/orders")) {
      createCalls += 1;
      const body = JSON.parse(request.body);
      assert.equal(body.amount, 481000);
      assert.equal(body.currency, "INR");
      return Response.json({ id: "order_fixture", amount: body.amount, currency: "INR" });
    }
    if (url.endsWith("/orders/order_fixture/payments")) return Response.json({ items: [payment] });
    if (url.endsWith("/payments/pay_fixture")) return Response.json(payment);
    assert.fail(`Unexpected gateway path ${url}`);
  };
  const server = createServer(createPaymentHandler(env, transport, store));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/payments`;
  const storefront = "https://d-ruaa-two.vercel.app";
  const browserHeaders = { Origin: storefront, "Sec-Fetch-Site": "cross-site" };
  const preflight = await fetch(base + "/orders", {
    method: "OPTIONS",
    headers: { ...browserHeaders, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), storefront);
  const config = await fetch(base + "/config", { headers: browserHeaders });
  assert.equal(config.headers.get("Access-Control-Allow-Origin"), storefront);
  assert.equal((await config.json()).enabled, true);
  const rejected = await fetch(base + "/config", { headers: { ...browserHeaders, Origin: "https://other.example" } });
  assert.equal(rejected.status, 403);
  assert.equal(rejected.headers.get("Access-Control-Allow-Origin"), null);

  const post = (path, body, headers = {}) => fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

  const id = randomUUID();
  const payload = {
    id, expectedSubtotal: 476000, expectedShipping: 5000,
    customer: { name: "Test Customer", phone: "9876500000", address: "Test Address", city: "Test City", state: "Gujarat", pincode: "380001" },
    items: [
      { productId: "dr-fr-001", variant: "The Radiant Oud", quantity: 10 },
      { productId: "dr-fr-001", variant: "Aurella", quantity: 10 },
    ],
  };
  assert.equal((await post("/orders", { ...payload, expectedSubtotal: 1 })).status, 409);
  assert.equal((await post("/orders", { ...payload, items: [{ ...payload.items[0], variant: "Unknown" }] })).status, 400);

  const created = await Promise.all([post("/orders", payload), post("/orders", payload)]);
  assert.deepEqual(created.map(({ status }) => status), [200, 200]);
  const order = await created[0].json();
  assert.equal(createCalls, 1);
  assert.equal(order.amount, 481000);
  assert.equal(order.status, "pending");
  assert.equal(order.customer, undefined);
  stock = 0;
  const retried = await post("/orders", payload);
  assert.equal(retried.status, 200);
  assert.equal((await retried.json()).checkout.gatewayId, "order_fixture");
  assert.equal(createCalls, 1);
  assert.equal((await post("/orders", { ...payload, id: randomUUID() })).status, 409);
  assert.equal((await post("/orders", { ...payload, customer: { ...payload.customer, name: "Different Customer" } })).status, 409);

  const confirmation = { razorpay_order_id: "order_fixture", razorpay_payment_id: "pay_fixture", razorpay_signature: "0".repeat(64) };
  assert.equal((await post(`/orders/${id}/verify`, confirmation)).status, 400);
  confirmation.razorpay_signature = createHmac("sha256", env.RAZORPAY_KEY_SECRET).update("order_fixture|pay_fixture").digest("hex");
  const authorized = await post(`/orders/${id}/verify`, confirmation);
  assert.equal((await authorized.json()).status, "pending");

  const webhookBody = () => JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { ...payment, status: "captured" } } } });
  const signedHeaders = (body) => ({ "x-razorpay-signature": createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex") });
  assert.equal((await post("/webhook", webhookBody())).status, 401);
  payment.amount = 1;
  await post("/webhook", webhookBody(), signedHeaders(webhookBody()));
  assert.equal((await (await fetch(`${base}/orders/${id}`)).json()).status, "pending");
  payment.amount = 481000;
  const captured = webhookBody();
  assert.equal((await post("/webhook", captured, signedHeaders(captured))).status, 200);
  assert.equal((await post("/webhook", captured, signedHeaders(captured))).status, 200);
  const paid = await (await fetch(`${base}/orders/${id}`)).json();
  assert.equal(paid.status, "paid");
  assert.equal(paid.paymentId, "pay_fixture");
  assert.equal(paid.checkout, null);
});
