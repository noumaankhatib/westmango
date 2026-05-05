import { getCartCount } from "@/lib/shopify-cart";
import { getCurrentCustomer, isAuthenticated } from "@/app/account/actions";
import ShopNavClient from "@/components/shop/ShopNavClient";

const ADMIN_EMAILS = process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim().toLowerCase()) ?? [];

function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export default async function ShopNav() {
  const [count, authenticated] = await Promise.all([
    getCartCount(),
    isAuthenticated(),
  ]);

  let user = null;
  if (authenticated) {
    const customer = await getCurrentCustomer();
    if (customer) {
      user = {
        name: [customer.firstName, customer.lastName].filter(Boolean).join(" ") || null,
        email: customer.email,
        image: null,
        isAdmin: isAdminEmail(customer.email),
      };
    }
  }

  return (
    <ShopNavClient
      cartCount={count}
      user={user}
    />
  );
}
