
import { ArrowRight, LockKeyhole, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { OrderSummary } from "../components/OrderSummary";
import { useCart } from "../context/CartContext";
import { useCatalogue } from "../context/CatalogueContext";
import { checkoutRequest, pendingCheckout, rememberCheckout, type CheckoutConfig, type OnlineOrder } from "../utils/checkout";
import { usePageMeta } from "../utils/usePageMeta";

export function Checkout() {
  usePageMeta("Checkout | Fragrances by D'Ruaa", "Review your cart and enter delivery details for your D'Ruaa order.");
  const { lines, subtotal, savings, stockIssues, unavailableCount, openCart } = useCart();
  const catalogue = useCatalogue();
  const navigate = useNavigate();
  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const previous = pendingCheckout();
  const request = useRef<{ id: string; fingerprint: string } | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    checkoutRequest<CheckoutConfig>("/config", undefined, controller.signal).then(setConfig).catch((reason) => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, []);

  const items = lines.map(({ productId, product, variant, quantity, unitPrice, lineTotal }) => ({
    productId, name: product.name, variant: variant ?? "", quantity,
    unitPaise: Math.round(unitPrice * 100), linePaise: Math.round(lineTotal * 100),
  }));
  const subtotalPaise = Math.round(subtotal * 100);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !config?.enabled || stockIssues.length || catalogue.error) return;
    busy.current = true;
    setSubmitting(true);
    setError("");
    const payload = {
      customer: Object.fromEntries(new FormData(event.currentTarget)),
      items: items.map(({ productId, variant, quantity }) => ({ productId, variant, quantity })),
      expectedSubtotal: subtotalPaise,
      expectedShipping: config.shipping,
    };
    try {
      const fingerprint = JSON.stringify(payload);
      if (request.current?.fingerprint !== fingerprint) request.current = { id: crypto.randomUUID(), fingerprint };
      const order = await checkoutRequest<OnlineOrder>("/orders", { id: request.current.id, ...payload });
      rememberCheckout(order.id);
      navigate(`/order/${order.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not start checkout.");
      window.dispatchEvent(new Event("catalogue-updated"));
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  }

  if (!items.length) {
    if (catalogue.loading || catalogue.error) return (
      <main id="main-content" className="container-px section-y" role={catalogue.error ? "alert" : "status"}>
        {catalogue.error || "Loading your cart."}
      </main>
    );
    return (
      <main id="main-content" tabIndex={-1} className="container-px section-y mx-auto max-w-2xl text-center">
        <span className="icon-ring mx-auto text-clay"><ShoppingBag size={20} /></span>
        <h1 className="editorial-title mt-6">Your cart is empty</h1>
        {unavailableCount > 0 && <p className="mt-3 text-muted">Your previous items are no longer available to order.</p>}
        <Link to="/catalogue" className="btn-dark mt-7">Explore the collection <ArrowRight size={16} /></Link>
        {previous && <Link to={`/order/${previous}`} className="link-line mx-4 mt-5 text-sm text-clay">Check your recent order</Link>}
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="grain bg-cream/50">
      <div className="container-px editorial-shell relative z-10 pb-20 pt-12">
        <p className="eyebrow">Checkout</p>
        <h1 className="editorial-title mt-5">Delivery <em className="text-clay">details.</em></h1>
        {previous && <Link to={`/order/${previous}`} className="link-line mt-4 text-sm text-clay">Already started payment? Check your recent order.</Link>}
        <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
          <form onSubmit={submit} className="panel bg-ivory p-5 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field-label">Full name <input name="name" autoComplete="name" required maxLength={100} className="field" /></label>
              <label className="field-label">Indian mobile number <input name="phone" type="tel" autoComplete="tel" required maxLength={25} className="field" /></label>
              <label className="field-label sm:col-span-2">Email (optional) <input name="email" type="email" autoComplete="email" maxLength={150} className="field" /></label>
              <label className="field-label sm:col-span-2">Street address <textarea name="address" autoComplete="street-address" required maxLength={400} rows={2} className="field resize-y" /></label>
              <label className="field-label">City <input name="city" autoComplete="address-level2" required maxLength={100} className="field" /></label>
              <label className="field-label">State <input name="state" autoComplete="address-level1" required maxLength={100} className="field" /></label>
              <label className="field-label">PIN code <input name="pincode" autoComplete="postal-code" inputMode="numeric" required pattern="[1-9][0-9]{5}" maxLength={6} className="field" /></label>
              <label className="field-label sm:col-span-2">Order notes (optional) <textarea name="notes" maxLength={500} rows={2} className="field resize-y" /></label>
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-clay">{error}</p>}
            {config && !config.enabled && <p role="status" className="mt-4 text-sm text-clay">Online checkout is unavailable. <Link className="underline" to="/contact">Contact us to order</Link>.</p>}
            {config?.enabled && config.mode === "test" && <p role="status" className="mt-4 text-sm text-clay">Test checkout. Use Razorpay test payment details.</p>}
            {unavailableCount > 0 && <p className="mt-3 text-sm text-muted">Unavailable items were excluded from this order.</p>}
            {stockIssues.length > 0 && (
              <div className="mt-4 text-sm text-clay" role="status">
                <ul>{stockIssues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
                <button type="button" className="mt-2 underline" onClick={openCart}>Edit your cart</button>
              </div>
            )}
            <button type="submit" disabled={submitting || !config?.enabled || stockIssues.length > 0 || Boolean(catalogue.error)} className="btn-dark mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
              {submitting ? "Preparing order…" : "Continue to payment"} <ArrowRight size={16} />
            </button>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted"><LockKeyhole size={15} aria-hidden="true" /> Payments are handled by Razorpay.</p>
          </form>
          <OrderSummary items={items} subtotal={subtotalPaise} shipping={config?.shipping ?? null} savings={Math.round(savings * 100)} />
        </div>
      </div>
    </main>
  );
}
