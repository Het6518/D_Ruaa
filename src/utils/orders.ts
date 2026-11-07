import { businessConfig } from "../data/config";
import { formatINR } from "./pricing";

export type Customer = { name: string; phone: string; email: string; address: string; city: string; state: string; pincode: string; notes: string };
export type OrderItem = { name: string; variant?: string; quantity: number; unitPrice: number; lineTotal: number };
export type Order = { id: string; createdAt: string; customer: Customer; items: OrderItem[]; total: number; utr: string };

const STORAGE_KEY = "druaa-orders";

export const createOrderId = () => {
  const now = new Date();
  const date = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `DR${date}-${Math.floor(1000 + Math.random() * 9000)}`;
};

// UPI deep link understood by GPay, PhonePe, Paytm, BHIM etc.; the same string is encoded in the QR code.
// Some UPI apps reject "+" for spaces or an encoded "@", so encode each value individually and keep the UPI ID as-is.
export const createUpiUrl = (amount: number, orderId: string) =>
  `upi://pay?pa=${businessConfig.upiId}&pn=${encodeURIComponent(businessConfig.upiPayeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${orderId}`)}`;

const readOrders = (): Order[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveOrder = (order: Order) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...readOrders()].slice(0, 20)));
  } catch {
    // storage unavailable; the WhatsApp message still carries the order
  }
};

export const getOrder = (id: string) => readOrders().find((order) => order.id === id);

export const orderWhatsAppMessage = (order: Order) => {
  const { customer } = order;
  const items = order.items.map((item) => `• ${item.name}${item.variant ? ` (${item.variant})` : ""} × ${item.quantity} = ${formatINR(item.lineTotal)}`).join("\n");
  return [
    `New order ${order.id}`,
    "",
    items,
    "",
    `Total paid: ${formatINR(order.total)}`,
    `UPI transaction ID (UTR): ${order.utr}`,
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    customer.email ? `Email: ${customer.email}` : null,
    `Address: ${customer.address}, ${customer.city}, ${customer.state} - ${customer.pincode}`,
    customer.notes ? `Notes: ${customer.notes}` : null,
    "",
    "Please verify the payment and confirm my order.",
  ].filter((line) => line !== null).join("\n");
};
