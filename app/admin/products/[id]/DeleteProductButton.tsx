"use client";

import { useState, useTransition } from "react";
import { deleteProductAction } from "../actions";

export function DeleteProductButton({
  productGid,
  productTitle,
}: {
  productGid: string;
  productTitle: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      try {
        await deleteProductAction(productGid);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to delete");
      }
    });
  };

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="px-4 py-2.5 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
      >
        Delete product
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-charcoal">
          Delete <strong>{productTitle}</strong>?
        </span>
        <button
          type="button"
          onClick={handleDelete}
          disabled={pending}
          className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60"
        >
          {pending ? "Deleting..." : "Confirm delete"}
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          disabled={pending}
          className="px-3 py-1.5 text-sm font-medium text-charcoal bg-white border border-cream-200 rounded-lg hover:border-gold/40 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
