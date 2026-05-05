"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { createProductAction, updateProductAction } from "./actions";
import type { ProductDetail } from "@/lib/shopify-products-admin";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-b from-gold-300 to-gold rounded-xl hover:shadow-glow transition-all disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

const inputClass =
  "w-full px-3 py-2.5 bg-white border border-cream-200 rounded-xl text-charcoal placeholder-charcoal/40 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-sm";
const labelClass = "block text-sm font-medium text-charcoal mb-1.5";

interface Props {
  mode: "create" | "edit";
  product?: ProductDetail;
}

export function ProductForm({ mode, product }: Props) {
  const action =
    mode === "edit" && product
      ? updateProductAction.bind(
          null,
          product.id,
          product.variantId,
          product.inventoryItemId
        )
      : createProductAction;

  const [rawState, formAction] = useFormState(action as never, null) as unknown as [
    { error?: string; success?: boolean } | null,
    (formData: FormData) => void,
  ];
  const state = rawState;

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state?.success && (
        <div className="px-4 py-3 rounded-xl bg-leaf/10 border border-leaf/30 text-sm text-leaf-700">
          Product saved successfully.
        </div>
      )}

      <div>
        <label htmlFor="title" className={labelClass}>
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={product?.title ?? ""}
          className={inputClass}
          placeholder="Alphonso Mangoes — Grade A1 (Dozen)"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="handle" className={labelClass}>
            Handle / slug
          </label>
          <input
            id="handle"
            name="handle"
            type="text"
            defaultValue={product?.handle ?? ""}
            className={inputClass}
            placeholder="auto-generated from title"
          />
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={product?.status ?? "DRAFT"}
            className={inputClass}
          >
            <option value="ACTIVE">Active (visible on storefront)</option>
            <option value="DRAFT">Draft (hidden)</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="descriptionHtml" className={labelClass}>
          Description
        </label>
        <textarea
          id="descriptionHtml"
          name="descriptionHtml"
          rows={5}
          defaultValue={product?.descriptionHtml ?? ""}
          className={`${inputClass} resize-y`}
          placeholder="Write product description (HTML allowed)"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="price" className={labelClass}>
            Price (₹)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="1"
            defaultValue={product?.price ?? ""}
            className={inputClass}
            placeholder="1800"
          />
        </div>
        <div>
          <label htmlFor="sku" className={labelClass}>
            SKU
          </label>
          <input
            id="sku"
            name="sku"
            type="text"
            defaultValue={product?.sku ?? ""}
            className={inputClass}
            placeholder="ALPHONSO-A1-12"
          />
        </div>
        <div>
          <label htmlFor="inventoryQuantity" className={labelClass}>
            Stock
          </label>
          <input
            id="inventoryQuantity"
            name="inventoryQuantity"
            type="number"
            min="0"
            step="1"
            defaultValue={product?.inventoryQuantity ?? ""}
            className={inputClass}
            placeholder="0"
          />
        </div>
      </div>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          name="trackInventory"
          defaultChecked={product ? product.tracksInventory : true}
          className="w-4 h-4 rounded border-cream-300 text-gold focus:ring-gold/30"
        />
        <span className="text-sm text-charcoal">
          Track inventory (uncheck to allow unlimited stock)
        </span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="vendor" className={labelClass}>
            Vendor
          </label>
          <input
            id="vendor"
            name="vendor"
            type="text"
            defaultValue={product?.vendor ?? ""}
            className={inputClass}
            placeholder="Yeskay Mango Farms"
          />
        </div>
        <div>
          <label htmlFor="productType" className={labelClass}>
            Product type
          </label>
          <input
            id="productType"
            name="productType"
            type="text"
            defaultValue={product?.productType ?? ""}
            className={inputClass}
            placeholder="Mango"
          />
        </div>
      </div>

      <div>
        <label htmlFor="tags" className={labelClass}>
          Tags
        </label>
        <input
          id="tags"
          name="tags"
          type="text"
          defaultValue={product?.tags?.join(", ") ?? ""}
          className={inputClass}
          placeholder="alphonso, dozen, premium (comma-separated)"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <SubmitButton label={mode === "create" ? "Create product" : "Save changes"} />
        <Link
          href={
            mode === "edit" && product
              ? `/admin/products`
              : "/admin/products"
          }
          className="px-5 py-2.5 text-sm font-medium text-charcoal bg-white border border-cream-200 rounded-xl hover:border-gold/40 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
