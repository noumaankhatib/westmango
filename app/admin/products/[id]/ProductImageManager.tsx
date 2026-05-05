"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { uploadImageAction, deleteImageAction } from "../actions";
import type { ProductImage } from "@/lib/shopify-products-admin";

interface Props {
  productGid: string;
  images: ProductImage[];
}

export function ProductImageManager({ productGid, images }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadImageAction(productGid, formData);
      if (!result.success) {
        setError(result.error || "Upload failed");
      } else {
        setSuccess("Image uploaded.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        router.refresh();
      }
    });
  };

  const handleDelete = (mediaId: string) => {
    if (!confirm("Delete this image?")) return;
    setError(null);
    setSuccess(null);
    setDeletingId(mediaId);
    startTransition(async () => {
      const result = await deleteImageAction(productGid, mediaId);
      setDeletingId(null);
      if (!result.success) {
        setError(result.error || "Delete failed");
      } else {
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="px-4 py-3 rounded-xl bg-leaf/10 border border-leaf/30 text-sm text-leaf-700">
          {success}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square rounded-xl overflow-hidden bg-cream-100 border border-cream-200"
            >
              <Image
                src={img.url}
                alt={img.altText ?? ""}
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleDelete(img.id)}
                disabled={pending && deletingId === img.id}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 text-red-600 inline-flex items-center justify-center shadow hover:bg-white disabled:opacity-50"
                aria-label="Delete image"
              >
                {pending && deletingId === img.id ? (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="block">
        <span className="sr-only">Upload image</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={pending}
          className="block w-full text-sm text-charcoal/70 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border file:border-cream-200 file:bg-white file:text-sm file:font-medium file:text-charcoal hover:file:border-gold/40 file:cursor-pointer disabled:opacity-50"
        />
      </label>
      {pending && !deletingId && (
        <p className="text-xs text-charcoal/60">Uploading...</p>
      )}
      <p className="text-xs text-charcoal/50">
        PNG, JPG, or WebP. Maximum 5 MB.
      </p>
    </div>
  );
}
