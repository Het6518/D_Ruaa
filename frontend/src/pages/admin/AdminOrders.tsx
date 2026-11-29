import { useEffect, useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminOrdersApi, type AdminOrder } from "../../utils/api";
import { formatINR } from "../../utils/pricing";

export function AdminOrders() {
  const [status, setStatus] = useState("new");
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminOrdersApi.list(status, page).then(({ data, count, pageSize }) => {
      if (!active) return;
      const available = Math.max(1, Math.ceil(count / pageSize));
      setOrders(data);
      setPages(available);
      if (page > available) setPage(available);
    }).catch((reason) => {
      if (active) setError(reason.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [status, page, version]);

  async function updateOrder(id: string, action: "fulfil" | "retryStock") {
    setBusy(id);
    try {
      await adminOrdersApi[action](id);
      setVersion((current) => current + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update order.");
    } finally { setBusy(""); }
  }

  return <AdminLayout>
    <h1 className="editorial-title">Orders</h1>
    <div className="mt-6 flex flex-wrap items-end gap-4">
      <label className="field-label">Show orders
        <select className="field" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="new">New paid orders</option>
          <option value="pending">Awaiting payment</option>
          <option value="stock_issue">Stock review</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="all">All orders</option>
        </select>
      </label>
      <button type="button" className="btn-outline" onClick={() => setVersion((current) => current + 1)}>Refresh</button>
    </div>
    {error && <p role="alert" className="mt-4 text-clay">{error}</p>}
    {loading ? <p role="status" className="mt-5">Loading orders…</p> :
      <div className="mt-6 grid gap-4">
        {!orders.length && !error && <p className="text-muted">No orders in this view.</p>}
        {orders.map((order) => <article key={order.id} className="panel p-5">
          <p className="break-all text-xs text-muted">{order.id} · {new Date(order.created_at).toLocaleString("en-IN")}</p>
          <h2 className="mt-2 font-display text-3xl">{order.customer.name} · {formatINR(order.amount / 100)}</h2>
          <p className="mt-2 text-sm text-clay">{order.mode === "test" ? "Test order · " : ""}{order.fulfilledAt ? "Fulfilled" : order.inventoryIssue ? "Paid · Stock review required" : order.payment_id ? "Paid" : "Awaiting payment"}</p>
          <p className="mt-2 text-sm">{order.customer.phone} {order.customer.email}</p>
          <p className="text-sm">{order.customer.address}, {order.customer.city}, {order.customer.state} {order.customer.pincode}</p>
          {order.customer.notes && <p className="mt-2 text-sm">Notes {order.customer.notes}</p>}
          <ul className="mt-3 grid gap-1 text-sm">{order.items.map((item) =>
            <li key={JSON.stringify([item.productId, item.variant])}>{item.quantity} × {item.name} {item.variant && `(${item.variant})`}</li>
          )}</ul>
          {order.payment_id && <p className="mt-2 text-xs text-muted">Payment reference {order.payment_id}</p>}
          {order.inventoryIssue && <button className="btn-outline mt-4" disabled={busy !== ""} onClick={() => void updateOrder(order.id, "retryStock")}>Retry stock allocation</button>}
          {order.payment_id && !order.fulfilledAt && !order.inventoryIssue && order.mode === "live" &&
            <button className="btn-dark mt-4" disabled={busy !== ""} onClick={() => void updateOrder(order.id, "fulfil")}>Mark fulfilled</button>}
        </article>)}
        {pages > 1 && <div className="flex items-center gap-3">
          <button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>{page} / {pages}</span>
          <button className="btn-outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>}
      </div>}
  </AdminLayout>;
}
