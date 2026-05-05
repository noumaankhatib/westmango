import Image from "next/image";
import Link from "next/link";
import { listProducts, productGidToLegacyId } from "@/lib/shopify-products-admin";
import { formatMoney } from "@/lib/shopify-admin";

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
  return `/admin/products${qs ? `?${qs}` : ""}`;
}

function StatusBadge({ status }: { status: string }) {
  const colors =
    status === "ACTIVE"
      ? "bg-leaf/10 text-leaf-700"
      : status === "DRAFT"
        ? "bg-cream-100 text-charcoal/60"
        : "bg-red-50 text-red-600";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${colors}`}>
      {status.toLowerCase()}
    </span>
  );
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; after?: string; before?: string }>;
}) {
  const { q, after, before } = await searchParams;

  const { products, pageInfo } = await listProducts({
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
            Products
          </h1>
          <p className="text-sm sm:text-base text-charcoal/60 mt-1">
            Create, edit, and manage your catalogue
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-gold-300 to-gold text-sm font-medium text-white hover:shadow-glow transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add product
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
            placeholder="Search by title, SKU, vendor..."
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
        {products.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-cream-100 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-charcoal/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-lg font-serif font-medium text-charcoal mb-1">No products found</h3>
            <p className="text-charcoal/50">
              {q ? `No products match "${q}"` : "Add your first product to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm text-left">
              <thead className="bg-cream-50/50 text-charcoal/50 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Stock</th>
                  <th className="py-3 px-4 font-semibold text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const legacyId = productGidToLegacyId(p.id);
                  return (
                    <tr
                      key={p.id}
                      className="border-t border-cream-100 hover:bg-cream-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/products/${legacyId}`}
                          className="flex items-center gap-3 min-w-[220px]"
                        >
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                            {p.imageUrl ? (
                              <Image
                                src={p.imageUrl}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="absolute inset-0 flex items-center justify-center text-charcoal/30 text-[10px]">
                                No img
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-charcoal truncate group-hover:text-saffron">
                              {p.title}
                            </p>
                            {p.sku && (
                              <p className="text-xs text-charcoal/50 truncate">SKU: {p.sku}</p>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="py-3.5 px-4 text-charcoal/70">
                        {p.totalInventory}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-charcoal whitespace-nowrap">
                        {formatMoney(p.price, p.currencyCode)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {products.length > 0 && (pageInfo.hasNextPage || pageInfo.hasPreviousPage) && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-charcoal/50">
          <p>Showing {products.length} products</p>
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
