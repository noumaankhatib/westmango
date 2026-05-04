"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { createCustomerAction, updateCustomerAction } from "./actions";
import type { CustomerDetail } from "@/lib/shopify-customers-admin";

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
  customer?: CustomerDetail;
}

export function CustomerForm({ mode, customer }: Props) {
  const action =
    mode === "edit" && customer
      ? updateCustomerAction.bind(null, customer.id)
      : createCustomerAction;

  const [rawState, formAction] = useFormState(action as never, null) as unknown as [
    { error?: string; success?: boolean } | null,
    (formData: FormData) => void,
  ];
  const state = rawState;

  const subscribed =
    customer?.emailMarketingConsent?.marketingState === "SUBSCRIBED";

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state?.success && (
        <div className="px-4 py-3 rounded-xl bg-leaf/10 border border-leaf/30 text-sm text-leaf-700">
          Customer updated successfully.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            First name
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            defaultValue={customer?.firstName ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Last name
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            defaultValue={customer?.lastName ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={customer?.email ?? ""}
            className={inputClass}
            placeholder="customer@example.com"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={customer?.phone ?? ""}
            className={inputClass}
            placeholder="+91 9999 999 999"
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
          defaultValue={customer?.tags?.join(", ") ?? ""}
          className={inputClass}
          placeholder="vip, wholesale (comma-separated)"
        />
      </div>

      <div>
        <label htmlFor="note" className={labelClass}>
          Note
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={customer?.note ?? ""}
          className={`${inputClass} resize-y`}
          placeholder="Internal note about this customer"
        />
      </div>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          name="emailMarketing"
          defaultChecked={subscribed}
          className="w-4 h-4 rounded border-cream-300 text-gold focus:ring-gold/30"
        />
        <span className="text-sm text-charcoal">
          Customer agreed to receive marketing emails
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <SubmitButton label={mode === "create" ? "Create customer" : "Save changes"} />
        <Link
          href={
            mode === "edit" && customer
              ? `/admin/customers/${customer.id.split("/").pop()}`
              : "/admin/customers"
          }
          className="px-5 py-2.5 text-sm font-medium text-charcoal bg-white border border-cream-200 rounded-xl hover:border-gold/40 transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
