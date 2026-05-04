"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  createCustomer,
  updateCustomer,
  deleteCustomer,
  type CustomerInput,
} from "@/lib/shopify-customers-admin";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized");
  }
}

function parseInput(formData: FormData): CustomerInput {
  const tagsRaw = formData.get("tags");
  const tags =
    typeof tagsRaw === "string" && tagsRaw.trim()
      ? tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  return {
    firstName: (formData.get("firstName") as string | null) ?? undefined,
    lastName: (formData.get("lastName") as string | null) ?? undefined,
    email: (formData.get("email") as string | null) ?? undefined,
    phone: (formData.get("phone") as string | null) ?? undefined,
    note: (formData.get("note") as string | null) ?? undefined,
    tags,
    emailMarketingOptIn: formData.get("emailMarketing") === "on",
  };
}

export async function createCustomerAction(
  _prevState: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string }> {
  await requireAdmin();
  const input = parseInput(formData);

  if (!input.email && !input.phone) {
    return { error: "Email or phone is required" };
  }

  const result = await createCustomer(input);
  if (!result.success || !result.customerId) {
    return { error: result.error || "Failed to create customer" };
  }

  revalidatePath("/admin/customers");
  const legacyId = result.customerId.split("/").pop();
  redirect(`/admin/customers/${legacyId}`);
}

export async function updateCustomerAction(
  customerGid: string,
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin();
  const input = parseInput(formData);

  const result = await updateCustomer(customerGid, input);
  if (!result.success) {
    return { error: result.error || "Failed to update customer" };
  }

  const legacyId = customerGid.split("/").pop();
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${legacyId}`);
  return { success: true };
}

export async function deleteCustomerAction(customerGid: string): Promise<void> {
  await requireAdmin();
  const result = await deleteCustomer(customerGid);
  if (!result.success) {
    throw new Error(result.error || "Failed to delete customer");
  }
  revalidatePath("/admin/customers");
  redirect("/admin/customers");
}
