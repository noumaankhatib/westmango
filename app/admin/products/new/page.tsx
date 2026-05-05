import Link from "next/link";
import { ProductForm } from "../ProductForm";

export default function NewProductPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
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
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-semibold text-charcoal">
          New product
        </h1>
        <p className="text-sm text-charcoal/60 mt-1">
          You can upload images after the product is created.
        </p>
      </div>

      <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 shadow-soft">
        <ProductForm mode="create" />
      </div>
    </div>
  );
}
