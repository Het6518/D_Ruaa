
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { OrderSummary } from "../components/OrderSummary";
import { useCart } from "../context/CartContext";
import { checkoutRequest, forgetCheckout, loadRazorpay, pendingCheckout, type OnlineOrder } from "../utils/checkout";
import { formatINR } from "../utils/pricing";
import { usePageMeta } from "../utils/usePageMeta";

export function OrderConfirmation() {
  const { id = "" } = useParams();
  return <OrderStatus key={id} id={id} />;
}

function OrderStatus({ id }: { id: string }) {
  usePageMeta("Order status | Fragrances by D'Ruaa", "View your D'Ruaa order and payment status.");
  const { removePurchased } = useCart();
  const [order, setOrder] = useState<OnlineOrder>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [paymentAttempted, setPaymentAttempted] = useState(false);
  const modalOpen = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    checkoutRequest<OnlineOrder>(`/orders/${id}`, undefined, controller.signal).then(setOrder).catch((reason) => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (order?.status !== "paid" || pendingCheckout() !== order.id) return;
    forgetCheckout();
    removePurchased(order.items);
    window.dispatchEvent(new Event("catalogue-updated"));
  }, [order, removePurchased]);

  async function refresh() {
    setChecking(true);
    setError("");
    try {
      const latest = await checkoutRequest<OnlineOrder>(`/orders/${id}`);
      setOrder(latest);
      if (latest.status !== "paid") setError("Payment hasn’t been confirmed yet. Check again if you completed it.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not check payment status.");
    } finally {
      setChecking(false);
    }
  }

  async function pay() {
    if (!order?.checkout || modalOpen.current) return;
    const { key, gatewayId } = order.checkout;
    modalOpen.current = true;
    setBusy(true);
    setError("");
    const close = () => {
      modalOpen.current = false;
      setBusy(false);
    };

    try {
      const Razorpay = await loadRazorpay();
      new Razorpay({
        key,
        order_id: gatewayId,
        amount: order.amount,
        currency: "INR",
        name: "Fragrances by D'Ruaa",
        image: "/logo.jpeg",
        theme: { color: "#93492F" },
        config: {
          display: {
            blocks: {
              upi: { name: "Pay with UPI", instruments: [{ method: "upi" }] },
            },
            sequence: ["block.upi"],
            preferences: { show_default_blocks: true },
          },
        },
        modal: { ondismiss: () => { close(); void refresh(); } },
        handler: async (result) => {
          setPaymentAttempted(true);
          try {
            const latest = await checkoutRequest<OnlineOrder>(`/orders/${id}/verify`, result);
            setOrder(latest);
            if (latest.status !== "paid") setError("Payment is awaiting confirmation. Check again before paying.");
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Check the order status before paying again.");
          } finally {
            close();
          }
        },
      }).open();
    } catch (reason) {
      close();
      setError(reason instanceof Error ? reason.message : "Could not open Razorpay.");
    }
  }

  const paid = order?.status === "paid";

  return (
    <main id="main-content" tabIndex={-1} className="grain bg-cream/50">
      <div className="container-px editorial-shell relative z-10 grid gap-8 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:gap-16">
        <div>
          <span className="icon-ring bg-ivory text-clay">{paid ? <Check size={21} /> : <LockKeyhole size={19} />}</span>
          <h1 className="editorial-title mt-5">{paid ? <>Payment <em className="text-clay">confirmed.</em></> : <>Order <em className="text-clay">payment.</em></>}</h1>
          {!order && !error && <p role="status" className="mt-5 text-muted">Loading order…</p>}
          {error && <p role="alert" className="mt-5 text-sm leading-6 text-clay">{error}</p>}
          {order && (
            <>
              <p className="mt-5 break-all text-xs text-muted">Order reference {order.id}</p>
              {order.mode === "test" && <p className="mt-3 text-sm text-clay">Razorpay test order.</p>}
              {order.checkout && (
                <p className="mt-3 text-sm text-muted">
                  {order.mode === "test"
                    ? "If UPI appears in Razorpay, use success@razorpay to simulate a payment."
                    : "Choose UPI in Razorpay to pay with a supported app or scan the QR code."}
                </p>
              )}
              {paid ? (
                <>
                  <p className="mt-3 text-muted">Payment reference {order.paymentId}.</p>
                  {order.inventoryIssue && <p className="mt-3 text-clay">Your payment was received. We’re checking stock before fulfilling your order.</p>}
                  <Link to="/catalogue" className="btn-dark mt-7">Continue shopping <ArrowRight size={16} /></Link>
                </>
              ) : (
                <div className="mt-6 flex flex-wrap gap-3">
                  {order.checkout && !paymentAttempted && <button type="button" onClick={pay} disabled={busy || checking} className="btn-dark disabled:opacity-50">{busy ? "Razorpay checkout…" : `Pay ${formatINR(order.amount / 100)}`} <ArrowRight size={16} /></button>}
                  <button type="button" onClick={refresh} disabled={busy || checking} className="btn-outline disabled:opacity-50">{checking ? "Checking…" : "Check payment status"}</button>
                </div>
              )}
            </>
          )}
          {!order && error && <button type="button" onClick={refresh} disabled={checking} className="btn-outline mt-6">{checking ? "Checking…" : "Retry"}</button>}
        </div>
        {order && <OrderSummary items={order.items} subtotal={order.subtotal} shipping={order.shipping} />}
      </div>
    </main>
  );
}
