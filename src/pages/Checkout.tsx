import { ArrowLeft, Check, Copy, ShieldCheck, ShoppingBag, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { businessConfig } from "../data/config";
import { createOrderId, createUpiUrl, orderWhatsAppMessage, saveOrder, type Customer, type OrderItem } from "../utils/orders";
import { formatINR } from "../utils/pricing";
import { usePageMeta } from "../utils/usePageMeta";
import { createWhatsAppUrl } from "../utils/whatsapp";

const inputClass = "w-full border border-border bg-white/70 p-4 text-sm transition focus:border-clay focus:outline-none";
const emptyCustomer: Customer = { name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", notes: "" };

// Totals are frozen when the customer moves to payment so the QR amount can't drift if the cart changes.
type PaymentSnapshot = { orderId: string; items: OrderItem[]; total: number };

function Summary({ items, total, savings }: { items: OrderItem[]; total: number; savings?: number }) {
  return (
    <aside className="border border-border bg-cream/55 p-6 lg:sticky lg:top-28 lg:self-start">
      <h2 className="font-display text-3xl font-semibold">Order Summary</h2>
      <ul className="mt-5 divide-y divide-border">
        {items.map((item) => (
          <li key={`${item.name}-${item.variant}`} className="flex justify-between gap-4 py-3 text-sm">
            <span>
              <span className="font-semibold">{item.name}</span>
              {item.variant && <span className="block text-xs uppercase tracking-[0.12em] text-clay">{item.variant}</span>}
              <span className="block text-xs text-muted">{item.quantity} × {formatINR(item.unitPrice)}</span>
            </span>
            <span className="font-semibold">{formatINR(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      {savings ? <p className="mt-3 flex justify-between border-t border-border pt-3 text-sm text-clay"><span>Bulk savings</span><span>−{formatINR(savings)}</span></p> : null}
      <p className="mt-3 flex justify-between border-t border-border pt-4 text-lg font-semibold"><span>Total</span><span>{formatINR(total)}</span></p>
      <p className="mt-3 text-xs leading-5 text-muted">Delivery charges, if any, will be confirmed with you on WhatsApp before dispatch.</p>
    </aside>
  );
}

export function Checkout() {
  usePageMeta("Checkout | Fragrances by D'Ruaa", "Complete your order from Fragrances by D'Ruaa with UPI.");
  const { lines, subtotal, savings, clearCart } = useCart();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [payment, setPayment] = useState<PaymentSnapshot | null>(null);
  const [utr, setUtr] = useState("");
  const [copied, setCopied] = useState(false);
  const update = (key: keyof Customer, value: string) => setCustomer((current) => ({ ...current, [key]: value }));

  const cartItems: OrderItem[] = lines.map((line) => ({ name: line.product.name, variant: line.variant, quantity: line.quantity, unitPrice: line.unitPrice, lineTotal: line.lineTotal }));

  if (!payment && lines.length === 0)
    return (
      <main className="container-px section-y mx-auto max-w-2xl text-center">
        <ShoppingBag size={44} className="mx-auto text-clay" strokeWidth={1.4} />
        <h1 className="mt-6 font-display text-5xl font-semibold">Your cart is empty</h1>
        <p className="mt-3 text-muted">Add a fragrance or candle to your cart to check out.</p>
        <Link to="/catalogue" className="mt-8 inline-flex bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa">Explore Collection</Link>
      </main>
    );

  const goToPayment = (event: FormEvent) => {
    event.preventDefault();
    setPayment({ orderId: createOrderId(), items: cartItems, total: subtotal });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!payment) return;
    const order = { id: payment.orderId, createdAt: new Date().toISOString(), customer, items: payment.items, total: payment.total, utr: utr.trim() };
    saveOrder(order);
    window.open(createWhatsAppUrl(orderWhatsAppMessage(order)), "_blank", "noopener,noreferrer");
    clearCart();
    navigate(`/order/${order.id}`);
  };

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(businessConfig.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked; the ID is visible to copy by hand
    }
  };

  const steps = ["Details", "Payment", "Confirmation"];
  const currentStep = payment ? 1 : 0;

  return (
    <main className="container-px section-y">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">{payment ? "Pay with UPI" : "Delivery Details"}</h1>
        <ol className="mt-8 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em]">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${i < currentStep ? "border-clay bg-clay text-ivory" : i === currentStep ? "border-charcoal bg-charcoal text-ivory" : "border-border text-muted"}`}>
                {i < currentStep ? <Check size={14} /> : i + 1}
              </span>
              <span className={i === currentStep ? "text-charcoal" : "text-muted"}>{step}</span>
              {i < steps.length - 1 && <span className="h-px w-8 bg-border" />}
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          {!payment ? (
            <form onSubmit={goToPayment} className="grid gap-5 border border-border bg-cream/30 p-6 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <input required placeholder="Full name *" value={customer.name} onChange={(e) => update("name", e.target.value)} className={inputClass} autoComplete="name" />
                <input required placeholder="Phone / WhatsApp *" pattern="[0-9+\s\-]{10,15}" title="Enter a valid phone number" value={customer.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} autoComplete="tel" inputMode="tel" />
              </div>
              <input type="email" placeholder="Email (optional)" value={customer.email} onChange={(e) => update("email", e.target.value)} className={inputClass} autoComplete="email" />
              <textarea required placeholder="House no., street, area, landmark *" rows={3} value={customer.address} onChange={(e) => update("address", e.target.value)} className={inputClass} autoComplete="street-address" />
              <div className="grid gap-5 sm:grid-cols-3">
                <input required placeholder="City *" value={customer.city} onChange={(e) => update("city", e.target.value)} className={inputClass} autoComplete="address-level2" />
                <input required placeholder="State *" value={customer.state} onChange={(e) => update("state", e.target.value)} className={inputClass} autoComplete="address-level1" />
                <input required placeholder="Pincode *" pattern="\d{6}" title="Enter a 6-digit pincode" value={customer.pincode} onChange={(e) => update("pincode", e.target.value)} className={inputClass} autoComplete="postal-code" inputMode="numeric" />
              </div>
              <textarea placeholder="Order notes — gift message, custom fragrance request… (optional)" rows={3} value={customer.notes} onChange={(e) => update("notes", e.target.value)} className={inputClass} />
              <button type="submit" className="bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa">Continue to Payment · {formatINR(subtotal)}</button>
              <p className="flex items-center gap-2 text-xs text-muted"><ShieldCheck size={15} className="text-clay" /> Payment is accepted only via UPI QR code.</p>
            </form>
          ) : (
            <div className="border border-border bg-cream/30 p-6 sm:p-8">
              <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
                <div className="mx-auto border border-border bg-white p-4">
                  <QRCodeSVG
                    value={createUpiUrl(payment.total, payment.orderId)}
                    size={220}
                    level="H"
                    fgColor="#26211d"
                    imageSettings={{ src: "/logo.jpeg", height: 44, width: 44, excavate: true }}
                  />
                  <p className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Scan with any UPI app</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Amount to pay</p>
                  <p className="mt-1 font-display text-5xl font-semibold">{formatINR(payment.total)}</p>
                  <p className="mt-2 text-sm text-muted">Order <span className="font-semibold text-charcoal">{payment.orderId}</span></p>
                  <div className="mt-5 flex items-center justify-between gap-3 border border-border bg-white/70 px-4 py-3 text-sm">
                    <span className="min-w-0 break-all"><span className="text-muted">UPI ID: </span><span className="font-semibold">{businessConfig.upiId}</span></span>
                    <button type="button" onClick={copyUpiId} className="flex shrink-0 items-center gap-1 text-xs font-semibold text-clay">{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</button>
                  </div>
                  <a href={createUpiUrl(payment.total, payment.orderId)} className="mt-3 flex items-center justify-center gap-2 border border-charcoal px-4 py-3 text-sm font-semibold transition hover:bg-charcoal hover:text-ivory md:hidden">
                    <Smartphone size={16} /> Pay with UPI App
                  </a>
                  <p className="mt-3 text-xs text-muted">Google Pay · PhonePe · Paytm · BHIM · any UPI app</p>
                </div>
              </div>

              <ol className="mt-8 grid gap-3 border-t border-border pt-6 text-sm text-muted sm:grid-cols-3">
                {["Scan the QR or tap “Pay with UPI App”.", `Pay exactly ${formatINR(payment.total)}.`, "Enter the 12-digit UPI transaction ID (UTR) below."].map((text, i) => (
                  <li key={text} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-charcoal text-xs font-semibold text-ivory">{i + 1}</span>{text}</li>
                ))}
              </ol>

              <form onSubmit={confirmOrder} className="mt-8 grid gap-4">
                <label className="text-sm font-semibold uppercase tracking-[0.14em]" htmlFor="utr">UPI Transaction ID (UTR)</label>
                <input id="utr" required pattern="\d{12}" title="The UTR / UPI reference number is 12 digits" inputMode="numeric" maxLength={12} placeholder="e.g. 412345678901" value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))} className={`${inputClass} tracking-[0.2em]`} />
                <p className="text-xs leading-5 text-muted">Find it in your UPI app under the payment details (called UTR, UPI Ref No. or Transaction ID).</p>
                <button type="submit" className="bg-charcoal px-6 py-4 text-sm font-semibold text-ivory transition hover:bg-cocoa">I Have Paid — Place Order</button>
                <p className="text-xs leading-5 text-muted">Your order details will be sent to us on WhatsApp. We verify every payment and confirm your order before dispatch.</p>
              </form>

              <button type="button" onClick={() => setPayment(null)} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-clay">
                <ArrowLeft size={15} /> Edit delivery details
              </button>
            </div>
          )}

          <Summary items={payment?.items ?? cartItems} total={payment?.total ?? subtotal} savings={payment ? undefined : savings} />
        </div>
      </div>
    </main>
  );
}
