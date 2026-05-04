import Link from "next/link";
import { listCustomers, customerGidToLegacyId } from "@/lib/shopify-customers-admin";
import { formatMoney, formatDateShort } from "@/lib/shopify-admin";

const PAGE_SIZE = 25;

function buildPaginationUrl(
  baseParams: { q?: string },
  cursor: string | null,
  direction: "after" | "before"
): string {
  const params = new URLSearchParams();
  if (baseParams.q) params.set("q", baseParams.q);
  if (cursor) params.set(direction, cursor);
  const qs = params.toString();
  return `/admin/customers${qs ? `?${qs}` : ""}`;
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; after?: string; before?: string }>;
}) {
  const { q, after, before } = await searchParams;

  const { customers, pageInfo } = await listCustomers({
    first: before ? undefined : PAGE_SIZE,
    last: before ? PAGE_SIZE : undefined,
    after: after || undefined,
    before: before || undefined,
    query: q,
  });

  const baseParams = { q };
  const prevUrl = buildPaginationUrl(baseParams, pageInfo.startCursor, "before");
  const nextUrl = buildPaginationUrl(baseParams, pageInfo.endCursor, "after");

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-semibold text-charcoal">
            Customers
          </h1>
          <p className="text-sm sm:text-base text-charcoal/60 mt-1">
            Create, view, edit and delete customers
          </p>
        </div>
        <Link
          href="/admin/customers/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-gold-300 to-gold text-sm font-medium text-white hover:shadow-glow transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add customer
        </Link>
      </div>

      <form className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal/40"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by name, email, phone..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-cream-200 rounded-xl text-charcoal placeholder-charcoal/40 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 text-sm font-medium text-charcoal/70 bg-white border border-cream-200 rounded-xl hover:border-gold/40 transition-colors"
        >
          Search
        </button>
      </form>

      <div className="bg-white border border-cream-200 rounded-2xl overflow-hidden shadow-soft">
        {customers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-cream-100 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-charcoal/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-serif font-medium text-charcoal mb-1">
              No customers found
            </h3>
            <p className="text-charcoal/50">
              {q ? `No customers match "${q}"` : "Create your first customer to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-cream-100 bg-cream-50/50">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Phone
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Orders
                  </th>
                  <th className="py-3 px-4 text-right text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Spent
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-charcoal/50 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const legacyId = customerGidToLegacyId(c.id);
                  return (
                    <tr
                      key={c.id}
                      className="border-b border-cream-100 hover:bg-cream-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/customers/${legacyId}`}
                          className="text-saffron hover:text-saffron-700 font-medium"
                        >
                          {c.displayName}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal/70">
                        {c.email || <span className="text-charcoal/30">—</span>}
                      </td>
                      <td className="py-3.5 px-4 text-charcoal/70">
                        {c.phone || <span className="text-charcoal/30">—</span>}
                      </td>
                      <td className="py-3.5 px-4 text-charcoal/70">{c.numberOfOrders}</td>
                      <td className="py-3.5 px-4 text-right font-medium text-charcoal whitespace-nowrap">
                        {formatMoney(c.amountSpent.amount, c.amountSpent.currencyCode)}
                      </td>
                      <td className="py-3.5 px-4 text-charcoal/60 whitespace-nowrap">
                        {formatDateShort(c.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {customers.length > 0 && (pageInfo.hasNextPage || pageInfo.hasPreviousPage) && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-charcoal/50">
          <p>Showing {customers.length} customers</p>
          <div className="flex items-center gap-2">
            {pageInfo.hasPreviousPage ? (
              <Link
                href={prevUrl}
                className="px-3 py-1.5 rounded-lg border border-cream-200 bg-white text-charcoal hover:border-gold/40 transition-all"
              >
                Previous
              </Link>
            ) : (
              <span className="px-3 py-1.5 rounded-lg border border-cream-200 bg-white text-charcoal/40">
                Previous
              </span>
            )}
            {pageInfo.hasNextPage ? (
              <Link
                href={nextUrl}
                className="px-3 py-1.5 rounded-lg border border-cream-200 bg-white text-charcoal hover:border-gold/40 transition-all"
              >
                Next
              </Link>
            ) : (
              <span className="px-3 py-1.5 rounded-lg border border-cream-200 bg-white text-charcoal/40">
                Next
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
