"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  fulfillOrder,
  cancelOrder,
  updateFulfillmentTracking,
  addOrderNote,
  updateOrderTags,
  closeOrder,
  openOrder,
  markOrderAsPaid,
  cancelFulfillment,
  updateOrder,
  deleteOrder,
  type OrderEditInput,
} from "@/lib/shopify-admin";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized");
  }
}

function legacyOrderId(orderGid: string): string {
  return orderGid.split("/").pop() ?? "";
}

export async function fulfillOrderAction(
  orderId: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const trackingCompany = formData.get("trackingCompany") as string | null;
  const trackingNumber = formData.get("trackingNumber") as string | null;
  const trackingUrl = formData.get("trackingUrl") as string | null;

  try {
    const result = await fulfillOrder(
      orderId,
      trackingCompany || undefined,
      trackingNumber || undefined,
      trackingUrl || undefined
    );

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to fulfill order" };
  } catch (error) {
    console.error("Fulfill order error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function cancelOrderAction(
  orderId: string,
  options?: { reason?: string; refund?: boolean; notifyCustomer?: boolean; restock?: boolean }
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await cancelOrder(orderId, options ?? {});
    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }
    return { success: false, error: result.error || "Failed to cancel order" };
  } catch (error) {
    console.error("Cancel order error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function updateTrackingAction(
  fulfillmentId: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const trackingCompany = formData.get("trackingCompany") as string | null;
  const trackingNumber = formData.get("trackingNumber") as string | null;
  const trackingUrl = formData.get("trackingUrl") as string | null;
  const notifyCustomer = formData.get("notifyCustomer") === "on";

  try {
    const result = await updateFulfillmentTracking(
      fulfillmentId,
      trackingCompany || undefined,
      trackingNumber || undefined,
      trackingUrl || undefined,
      notifyCustomer
    );

    if (result.success) {
      revalidatePath("/admin/orders");
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to update tracking" };
  } catch (error) {
    console.error("Update tracking error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function addOrderNoteAction(
  orderId: string,
  note: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await addOrderNote(orderId, note);

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to add note" };
  } catch (error) {
    console.error("Add note error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function updateOrderTagsAction(
  orderId: string,
  tags: string[]
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await updateOrderTags(orderId, tags);

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to update tags" };
  } catch (error) {
    console.error("Update tags error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function closeOrderAction(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await closeOrder(orderId);

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to close order" };
  } catch (error) {
    console.error("Close order error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function openOrderAction(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await openOrder(orderId);

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to open order" };
  } catch (error) {
    console.error("Open order error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function markOrderAsPaidAction(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await markOrderAsPaid(orderId);

    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to mark order as paid" };
  } catch (error) {
    console.error("Mark as paid error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function cancelFulfillmentAction(
  fulfillmentId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await cancelFulfillment(fulfillmentId);

    if (result.success) {
      revalidatePath("/admin/orders");
      return { success: true };
    }

    return { success: false, error: result.error || "Failed to cancel fulfillment" };
  } catch (error) {
    console.error("Cancel fulfillment error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function updateOrderAction(
  orderId: string,
  input: OrderEditInput
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  try {
    const result = await updateOrder(orderId, input);
    if (result.success) {
      revalidatePath("/admin/orders");
      revalidatePath(`/admin/orders/${legacyOrderId(orderId)}`);
      return { success: true };
    }
    return { success: false, error: result.error || "Failed to update order" };
  } catch (error) {
    console.error("Update order error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }
}

export async function deleteOrderAction(orderId: string): Promise<void> {
  await requireAdmin();
  const result = await deleteOrder(orderId);
  if (!result.success) {
    throw new Error(result.error || "Failed to delete order");
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}

export interface BulkDeleteResult {
  deleted: number;
  failed: { orderId: string; name?: string; error: string }[];
}

export async function bulkDeleteOrdersAction(
  orders: { id: string; name?: string }[]
): Promise<BulkDeleteResult> {
  await requireAdmin();

  const failed: BulkDeleteResult["failed"] = [];
  let deleted = 0;

  for (const order of orders) {
    try {
      const result = await deleteOrder(order.id);
      if (result.success) {
        deleted += 1;
      } else {
        failed.push({
          orderId: order.id,
          name: order.name,
          error: result.error || "Failed to delete",
        });
      }
    } catch (error) {
      failed.push({
        orderId: order.id,
        name: order.name,
        error: error instanceof Error ? error.message : "Unexpected error",
      });
    }
  }

  if (deleted > 0) {
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  }

  return { deleted, failed };
}
