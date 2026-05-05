"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  createProductAdmin,
  updateProductAdmin,
  deleteProductAdmin,
  uploadProductImage,
  deleteProductImage,
  productGidToLegacyId,
  type ProductInput,
} from "@/lib/shopify-products-admin";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized");
  }
}

function parseInput(formData: FormData): ProductInput {
  const tagsRaw = formData.get("tags");
  const tags =
    typeof tagsRaw === "string" && tagsRaw.trim()
      ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

  const status = formData.get("status");
  const safeStatus =
    status === "ACTIVE" || status === "DRAFT" || status === "ARCHIVED"
      ? status
      : "DRAFT";

  const priceRaw = formData.get("price");
  const price = typeof priceRaw === "string" && priceRaw.trim() !== "" ? priceRaw.trim() : undefined;

  const invRaw = formData.get("inventoryQuantity");
  const inventoryQuantity =
    typeof invRaw === "string" && invRaw.trim() !== ""
      ? Math.max(0, parseInt(invRaw, 10) || 0)
      : undefined;

  return {
    title: ((formData.get("title") as string | null) ?? "").trim() || undefined,
    handle: ((formData.get("handle") as string | null) ?? "").trim() || undefined,
    descriptionHtml: ((formData.get("descriptionHtml") as string | null) ?? "") || undefined,
    status: safeStatus,
    vendor: ((formData.get("vendor") as string | null) ?? "").trim() || undefined,
    productType: ((formData.get("productType") as string | null) ?? "").trim() || undefined,
    tags,
    price,
    sku: ((formData.get("sku") as string | null) ?? "").trim() || undefined,
    inventoryQuantity,
    trackInventory: formData.get("trackInventory") === "on",
  };
}

export async function createProductAction(
  _prevState: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string }> {
  await requireAdmin();
  const input = parseInput(formData);

  if (!input.title) {
    return { error: "Title is required" };
  }

  const result = await createProductAdmin(input);
  if (!result.success || !result.productId) {
    return { error: result.error || "Failed to create product" };
  }

  revalidatePath("/admin/products");
  const legacyId = productGidToLegacyId(result.productId);
  redirect(`/admin/products/${legacyId}`);
}

export async function updateProductAction(
  productGid: string,
  variantId: string | null,
  inventoryItemId: string | null,
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin();
  const input = parseInput(formData);

  const result = await updateProductAdmin(
    productGid,
    input,
    variantId ?? undefined,
    inventoryItemId ?? undefined
  );
  if (!result.success) {
    return { error: result.error || "Failed to update product" };
  }

  const legacyId = productGidToLegacyId(productGid);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${legacyId}`);
  return { success: true };
}

export async function deleteProductAction(productGid: string): Promise<void> {
  await requireAdmin();
  const result = await deleteProductAdmin(productGid);
  if (!result.success) {
    throw new Error(result.error || "Failed to delete product");
  }
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function uploadImageAction(
  productGid: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: "No file selected" };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: "Image must be 5 MB or smaller" };
  }
  if (!file.type.startsWith("image/")) {
    return { success: false, error: "Only image files are allowed" };
  }

  const result = await uploadProductImage(productGid, file);
  if (!result.success) return result;

  const legacyId = productGidToLegacyId(productGid);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${legacyId}`);
  return { success: true };
}

export async function deleteImageAction(
  productGid: string,
  mediaId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const result = await deleteProductImage(productGid, mediaId);
  if (!result.success) return result;

  const legacyId = productGidToLegacyId(productGid);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${legacyId}`);
  return { success: true };
}
