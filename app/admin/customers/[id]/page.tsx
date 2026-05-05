import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomer, getCustomerByEmail } from "@/lib/shopify-customers-admin";
import { formatMoney, formatDate } from "@/lib/shopify-admin";
import { CustomerForm } from "../CustomerForm";
import { DeleteCustomerButton } from "./DeleteCustomerButton";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = decodeURIComponent(rawId);

  // Accept exactly one of: numeric legacy ID, full Customer GID, or email.
  // Anything else 404s before reaching Shopify.
  const isNumericId = /^[0-9]+$/.test(id);
  const isGid = /^gid:\/\/shopify\/Customer\/[0-9]+$/.test(id);
  const isEmail = /^[^\s"\\@]+@[^\s"\\@]+\.[^\s"\\@]+$/.test(id);

  let customer;
  if (isEmail) {
    customer = await getCustomerByEmail(id);
  } else if (isGid) {
    customer = await getCustomer(id);
  } else if (isNumericId) {
    customer = await getCustomer(`gid://shopify/Customer/${id}`);
  } else {
    notFound();
  }
  if (!customer) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
      <div className="mb-6">
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1 text-sm text-saffron hover:text-saffron-700 font-medium mb-3"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to customers
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-semibold text-charcoal">
              {customer.displayName}
            </h1>
            <p className="text-sm text-charcoal/60 mt-1">
              Customer since {formatDate(customer.createdAt)}
            </p>
          </div>
          <DeleteCustomerButton
            customerGid={customer.id}
            customerName={customer.displayName}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2 min-w-0">
          <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 shadow-soft">
            <h2 className="font-serif font-semibold text-charcoal mb-5">
              Customer details
            </h2>
            <CustomerForm mode="edit" customer={customer} />
          </div>
        </div>

        <aside className="space-y-4 lg:space-y-6 min-w-0">
          <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
            <h3 className="font-serif font-semibold text-charcoal mb-4">Summary</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/60">Orders</dt>
                <dd className="font-medium text-charcoal">{customer.numberOfOrders}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/60">Total spent</dt>
                <dd className="font-medium text-charcoal">
                  {formatMoney(customer.amountSpent.amount, customer.amountSpent.currencyCode)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/60">Account state</dt>
                <dd className="font-medium text-charcoal">
                  {customer.state.toLowerCase()}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/60">Email verified</dt>
                <dd className="font-medium text-charcoal">
                  {customer.verifiedEmail ? "Yes" : "No"}
                </dd>
              </div>
            </dl>
          </div>

          {customer.defaultAddress && (
            <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
              <h3 className="font-serif font-semibold text-charcoal mb-4">
                Default address
              </h3>
              <address className="not-italic text-sm text-charcoal/70 space-y-1">
                {(customer.defaultAddress.firstName || customer.defaultAddress.lastName) && (
                  <p>
                    {customer.defaultAddress.firstName} {customer.defaultAddress.lastName}
                  </p>
                )}
                {customer.defaultAddress.company && <p>{customer.defaultAddress.company}</p>}
                {customer.defaultAddress.address1 && <p>{customer.defaultAddress.address1}</p>}
                {customer.defaultAddress.address2 && <p>{customer.defaultAddress.address2}</p>}
                <p>
                  {[
                    customer.defaultAddress.city,
                    customer.defaultAddress.province,
                    customer.defaultAddress.zip,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {customer.defaultAddress.country && <p>{customer.defaultAddress.country}</p>}
                {customer.defaultAddress.phone && (
                  <p className="text-charcoal/50">{customer.defaultAddress.phone}</p>
                )}
              </address>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
