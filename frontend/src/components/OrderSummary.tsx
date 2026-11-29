
import { formatINR } from "../utils/pricing";
import type { OrderLine } from "../utils/checkout";

type Props = {
  items: OrderLine[];
  subtotal: number;
  shipping: number | null;
  savings?: number;
};

export function OrderSummary({ items, subtotal, shipping, savings = 0 }: Props) {
  return (
    <aside className="panel self-start bg-ivory p-5 sm:p-7" aria-label="Order summary">
      <h2 className="font-display text-4xl font-medium">Order summary</h2>
      <ul className="mt-4 divide-y divide-border">
        {items.map((item) => (
          <li key={JSON.stringify([item.productId, item.variant])} className="flex items-start justify-between gap-4 py-3 text-sm">
            <div>
              <p className="font-semibold">{item.name}</p>
              {item.variant && <p className="text-xs text-clay">{item.variant}</p>}
              <p className="mt-1 text-xs text-muted">{item.quantity} × {formatINR(item.unitPaise / 100)}</p>
            </div>
            <span className="shrink-0 font-semibold">{formatINR(item.linePaise / 100)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid gap-2 border-t border-border pt-4 text-sm">
        {savings > 0 && <div className="flex justify-between gap-4 text-clay"><dt>Bulk savings included</dt><dd>{formatINR(savings / 100)}</dd></div>}
        <div className="flex justify-between gap-4"><dt>Subtotal</dt><dd>{formatINR(subtotal / 100)}</dd></div>
        <div className="flex justify-between gap-4"><dt>Delivery</dt><dd>{shipping === null ? "Unavailable" : shipping === 0 ? "Included" : formatINR(shipping / 100)}</dd></div>
        {shipping !== null && <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 text-lg font-semibold"><dt>Total</dt><dd>{formatINR((subtotal + shipping) / 100)}</dd></div>}
      </dl>
    </aside>
  );
}
