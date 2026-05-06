"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { bulkDeleteOrdersAction, type BulkDeleteResult } from "./actions";

type OrderRow = {
  id: string;
  orderNumber: number;
  name: string;
  isTest: boolean;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  itemCount: number;
  financialStatus: string;
  fulfillmentStatus: string;
  total: string;
  currency: string;
  cancelledAt?: string | null;
};

function StatusBadge({ status, type }: { status: string; type: "financial" | "fulfillment" }) {
  const s = status.toLowerCase();
  let cls = "bg-cream-100 text-charcoal/60";
  if (type === "financial") {
    if (s === "paid") cls = "bg-leaf/10 text-leaf-700";
    else if (s === "pending") cls = "bg-gold/10 text-saffron";
    else if (s === "refunded" || s === "partially_refunded") cls = "bg-red-50 text-red-600";
  } else {
    if (s === "fulfilled") cls = "bg-leaf/10 text-leaf-700";
    else if (s === "unfulfilled") cls = "bg-gold/10 text-saffron";
    else if (s === "partially_fulfilled") cls = "bg-blue-50 text-blue-600";
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso)
  );
}

function formatMoney(amount: string, currency: string): string {
  const num = parseFloat(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(num);
}

export default function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [resultMessage, setResultMessage] = useState<{
    tone: "success" | "error" | "warning";
    text: string;
    details?: BulkDeleteResult["failed"];
  } | null>(null);

  const allIds = useMemo(() => orders.map((o) => o.id), [orders]);
  const allSelected = selected.size > 0 && selected.size === orders.length;
  const someSelected = selected.size > 0 && !allSelected;

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(allIds));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleBulkDelete() {
    if (selected.size === 0) return;
    const count = selected.size;
    if (
      !confirm(
        `Permanently delete ${count} order${count === 1 ? "" : "s"}?\n\n` +
          `Each order must already be cancelled and refunded — Shopify will reject any that aren't. ` +
          `This cannot be undone.`
      )
    ) {
      return;
    }

    setIsDeleting(true);
    setResultMessage(null);

    const payload = orders
      .filter((o) => selected.has(o.id))
      .map((o) => ({ id: o.id, name: o.name }));

    try {
      const result = await bulkDeleteOrdersAction(payload);

      if (result.deleted > 0 && result.failed.length === 0) {
        setResultMessage({
          tone: "success",
          text: `Deleted ${result.deleted} order${result.deleted === 1 ? "" : "s"}.`,
        });
      } else if (result.deleted > 0 && result.failed.length > 0) {
        setResultMessage({
          tone: "warning",
          text: `Deleted ${result.deleted}, but ${result.failed.length} could not be deleted.`,
          details: result.failed,
        });
      } else {
        setResultMessage({
          tone: "error",
          text: `Could not delete any of the ${result.failed.length} selected order${result.failed.length === 1 ? "" : "s"}. Cancel and refund them first.`,
          details: result.failed,
        });
      }

      const deletedIds = new Set(payload.map((p) => p.id));
      const failedIds = new Set(result.failed.map((f) => f.orderId));
      setSelected(new Set([...selected].filter((id) => !deletedIds.has(id) || failedIds.has(id))));
      router.refresh();
    } catch (error) {
      setResultMessage({
        tone: "error",
        text: error instanceof Error ? error.message : "Unexpected error",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      {selected.size > 0 && (
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 bg-saffron/5 border border-saffron/30 rounded-xl">
          <div className="text-sm text-charcoal">
            <strong>{selected.size}</strong> order{selected.size === 1 ? "" : "s"} selected
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm font-medium text-charcoal bg-white border border-cream-200 rounded-lg hover:bg-cream-50 disabled:opacity-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isDeleting ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Deleting...
                </>
              ) : (
                <>Delete selected</>
              )}
            </button>
          </div>
        </div>
      )}

      {resultMessage && (
        <div
          className={`mb-3 px-4 py-3 rounded-xl border text-sm ${
            resultMessage.tone === "success"
              ? "bg-leaf/10 border-leaf/30 text-leaf-700"
              : resultMessage.tone === "warning"
              ? "bg-gold/10 border-gold/30 text-saffron-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-medium">{resultMessage.text}</div>
              {resultMessage.details && resultMessage.details.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">
                  {resultMessage.details.map((f) => (
                    <li key={f.orderId}>
                      <span className="font-mono">{f.name ?? f.orderId.split("/").pop()}</span>: {f.error}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              type="button"
              onClick={() => setResultMessage(null)}
              className="text-charcoal/40 hover:text-charcoal"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-cream-200 rounded-2xl overflow-hidden shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-cream-100 bg-cream-50/50">
                <th className="py-3 px-4 text-left">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded border-cream-300 text-gold focus:ring-gold/30 focus:ring-offset-0"
                    aria-label="Select all orders on this page"
                  />
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Order
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Date
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Customer
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Items
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Payment
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Fulfillment
                </th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isChecked = selected.has(order.id);
                return (
                  <tr
                    key={order.id}
                    className={`border-b border-cream-100 transition-colors ${
                      isChecked ? "bg-saffron/5" : "hover:bg-cream-50/50"
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleOne(order.id)}
                        className="w-4 h-4 rounded border-cream-300 text-gold focus:ring-gold/30 focus:ring-offset-0"
                        aria-label={`Select order ${order.name}`}
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="text-saffron hover:text-saffron-700 font-medium"
                      >
                        {order.name}
                      </Link>
                      {order.isTest && (
                        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gold/10 text-saffron uppercase">
                          Test
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-charcoal/60">{formatDate(order.createdAt)}</td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/admin/customers/${encodeURIComponent(order.customerEmail)}`}
                        className="text-charcoal/70 hover:text-charcoal transition-colors"
                      >
                        {order.customerName}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-charcoal/60">
                      {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={order.financialStatus} type="financial" />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={order.fulfillmentStatus} type="fulfillment" />
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-charcoal">
                      {formatMoney(order.total, order.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
