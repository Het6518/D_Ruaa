
import { API_ORIGIN } from "./api";

export type CheckoutConfig = { enabled: boolean; shipping: number | null; mode: "test" | "live" };
export type OrderLine = { productId: string; name: string; variant: string; quantity: number; unitPaise: number; linePaise: number };
export type OnlineOrder = {
  id: string;
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  amount: number;
  status: "pending" | "paid";
  mode: "test" | "live";
  paymentId: string | null;
  inventoryIssue?: boolean;
  checkout: { key: string; gatewayId: string } | null;
};
export type RazorpayResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: "INR";
  name: string;
  image: string;
  theme: { color: string };
  config: {
    display: {
      blocks: Record<string, { name: string; instruments: { method: "upi" }[] }>;
      sequence: string[];
      preferences: { show_default_blocks: boolean };
    };
  };
  handler: (result: RazorpayResult) => void;
  modal: { ondismiss: () => void };
};
type RazorpayWindow = Window & { Razorpay?: new (options: RazorpayOptions) => { open: () => void } };

let scriptPromise: Promise<void> | undefined;

export function loadRazorpay() {
  const checkoutWindow = window as RazorpayWindow;
  if (checkoutWindow.Razorpay) return Promise.resolve(checkoutWindow.Razorpay);
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      scriptPromise = undefined;
      reject(new Error("Razorpay could not load. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });
  return scriptPromise.then(() => {
    if (!checkoutWindow.Razorpay) throw new Error("Razorpay is currently unavailable.");
    return checkoutWindow.Razorpay;
  });
}

export async function checkoutRequest<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  if (import.meta.env.PROD && !API_ORIGIN) throw new Error("Online checkout is currently unavailable.");
  const response = await fetch(`${API_ORIGIN}/api/payments${path}`, {
    credentials: "omit",
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Online checkout is currently unavailable.");
  return data as T;
}

const CHECKOUT_ORDER = "druaa-checkout-order";

export function rememberCheckout(id: string) {
  try { sessionStorage.setItem(CHECKOUT_ORDER, id); } catch { /* Orders are saved on the server. */ }
}

export function pendingCheckout() {
  try { return sessionStorage.getItem(CHECKOUT_ORDER); } catch { return null; }
}

export function forgetCheckout() {
  try { sessionStorage.removeItem(CHECKOUT_ORDER); } catch { /* Storage may be disabled. */ }
}
