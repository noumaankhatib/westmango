import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductAdmin } from "@/lib/shopify-products-admin";
import { ProductForm } from "../ProductForm";
import { ProductImageManager } from "./ProductImageManager";
import { DeleteProductButton } from "./DeleteProductButton";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = decodeURIComponent(rawId);

  const isNumericId = /^[0-9]+$/.test(id);
  const isGid = /^gid:\/\/shopify\/Product\/[0-9]+$/.test(id);

  let product;
  if (isGid) {
    product = await getProductAdmin(id);
  } else if (isNumericId) {
    product = await getProductAdmin(`gid://shopify/Product/${id}`);
  } else {
    notFound();
  }
  if (!product) notFound();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
      <div className="mb-6">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-sm text-saffron hover:text-saffron-700 font-medium mb-3"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to products
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-semibold text-charcoal">
              {product.title}
            </h1>
            <p className="text-sm text-charcoal/60 mt-1">
              {product.status.toLowerCase()} · {product.totalInventory} in stock
            </p>
          </div>
          <DeleteProductButton productGid={product.id} productTitle={product.title} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2 min-w-0">
          <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 shadow-soft">
            <h2 className="font-serif font-semibold text-charcoal mb-5">
              Product details
            </h2>
            <ProductForm mode="edit" product={product} />
          </div>
        </div>

        <aside className="space-y-4 lg:space-y-6 min-w-0">
          <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
            <h3 className="font-serif font-semibold text-charcoal mb-4">Images</h3>
            <ProductImageManager productGid={product.id} images={product.images} />
          </div>

          {product.status === "ACTIVE" && (
            <div className="bg-white border border-cream-200 rounded-2xl p-5 shadow-soft">
              <h3 className="font-serif font-semibold text-charcoal mb-2">Storefront</h3>
              <p className="text-sm text-charcoal/60 mb-3">
                This product is live on your store.
              </p>
              <Link
                href={`/shop/${product.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-saffron hover:text-saffron-700 font-medium"
              >
                View on storefront
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
