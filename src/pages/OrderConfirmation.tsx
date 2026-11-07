import { CheckCircle2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getOrder, orderWhatsAppMessage } from "../utils/orders";
import { formatINR } from "../utils/pricing";
import { usePageMeta } from "../utils/usePageMeta";
import { createWhatsAppUrl } from "../utils/whatsapp";

export function OrderConfirmation() {
  const { id = "" } = useParams();
  const order = getOrder(id);
  usePageMeta("Order Placed | Fragrances by D'Ruaa", "Your order with Fragrances by D'Ruaa.");

  return (
    <main className="container-px section-y">
      <div className="mx-auto max-w-3xl text-center">
        <CheckCircle2 size={52} className="mx-auto text-clay" strokeWidth={1.4} />
        <p className="eyebrow mt-6">Thank you</p>
        <h1 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">Your order is placed</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted">
          Order <span className="font-semibold text-charcoal">{id}</span> has been received. We'll verify your UPI payment and confirm dispatch with you on WhatsApp.
        </p>
      </div>

      {order && (
        <div className="mx-auto mt-12 max-w-3xl border border-border bg-cream/55 p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">Delivering to</h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                <span className="font-semibold text-charcoal">{order.customer.name}</span><br />
                {order.customer.address}<br />
                {order.customer.city}, {order.customer.state} - {order.customer.pincode}<br />
                {order.customer.phone}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">Payment</h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                UPI · {formatINR(order.total)}<br />
                UTR <span className="font-semibold text-charcoal">{order.utr}</span><br />
                Status: awaiting verification
              </p>
            </div>
          </div>
          <ul className="mt-6 divide-y divide-border border-t border-border">
            {order.items.map((item) => (
              <li key={`${item.name}-${item.variant}`} className="flex justify-between gap-4 py-3 text-sm">
                <span>{item.name}{item.variant ? ` · ${item.variant}` : ""} <span className="text-muted">× {item.quantity}</span></span>
                <span className="font-semibold">{formatINR(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-border pt-4 text-lg font-semibold"><span>Total</span><span>{formatINR(order.total)}</span></p>
        </div>
      )}

      <div className="mx-auto mt-10 flex max-w-3xl flex-col justify-center gap-3 sm:flex-row">
        {order && (
          <a href={createWhatsAppUrl(orderWhatsAppMessage(order))} target="_blank" rel="noreferrer" className="border border-border px-6 py-4 text-center text-sm font-semibold transition hover:border-clay">
            WhatsApp didn't open? Send order again
          </a>
        )}
        <Link to="/catalogue" className="bg-charcoal px-6 py-4 text-center text-sm font-semibold text-ivory transition hover:bg-cocoa">Continue Shopping</Link>
      </div>
    </main>
  );
}
