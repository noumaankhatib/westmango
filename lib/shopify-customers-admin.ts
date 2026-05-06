/**
 * Shopify Admin API client for customer CRUD.
 * Reuses adminFetch from shopify-admin.ts.
 */

import { adminFetch } from "@/lib/shopify-admin";

export interface CustomerListItem {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string;
  email: string | null;
  phone: string | null;
  numberOfOrders: number;
  amountSpent: { amount: string; currencyCode: string };
  state: string;
  verifiedEmail: boolean;
  createdAt: string;
  tags: string[];
}

export interface CustomerAddress {
  id?: string;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  zip: string | null;
  phone: string | null;
}

export interface CustomerDetail extends CustomerListItem {
  note: string | null;
  defaultAddress: CustomerAddress | null;
  addresses: CustomerAddress[];
  emailMarketingConsent: {
    marketingState: string;
    marketingOptInLevel: string | null;
  } | null;
}

export interface CustomersPageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface PaginatedCustomers {
  customers: CustomerListItem[];
  pageInfo: CustomersPageInfo;
}

const CUSTOMER_LIST_FIELDS = `
  id
  firstName
  lastName
  displayName
  email
  phone
  numberOfOrders
  amountSpent { amount currencyCode }
  state
  verifiedEmail
  createdAt
  tags
`;

const CUSTOMER_DETAIL_FIELDS = `
  ${CUSTOMER_LIST_FIELDS}
  note
  defaultAddress {
    id
    firstName
    lastName
    company
    address1
    address2
    city
    province
    country
    zip
    phone
  }
  addresses {
    id
    firstName
    lastName
    company
    address1
    address2
    city
    province
    country
    zip
    phone
  }
  emailMarketingConsent {
    marketingState
    marketingOptInLevel
  }
`;

function mapListItem(node: any): CustomerListItem {
  return {
    id: node.id,
    firstName: node.firstName,
    lastName: node.lastName,
    displayName:
      node.displayName ||
      `${node.firstName ?? ""} ${node.lastName ?? ""}`.trim() ||
      node.email ||
      "Unnamed customer",
    email: node.email,
    phone: node.phone,
    numberOfOrders: parseInt(String(node.numberOfOrders ?? "0"), 10) || 0,
    amountSpent: {
      amount: node.amountSpent?.amount ?? "0",
      currencyCode: node.amountSpent?.currencyCode ?? "INR",
    },
    state: node.state ?? "ENABLED",
    verifiedEmail: !!node.verifiedEmail,
    createdAt: node.createdAt,
    tags: node.tags ?? [],
  };
}

export async function listCustomers(options: {
  first?: number;
  last?: number;
  after?: string;
  before?: string;
  query?: string;
} = {}): Promise<PaginatedCustomers> {
  const { first, last, after, before, query: searchQuery } = options;

  const query = `
    query ListCustomers($first: Int, $last: Int, $after: String, $before: String, $query: String) {
      customers(first: $first, last: $last, after: $after, before: $before, sortKey: CREATED_AT, reverse: true, query: $query) {
        edges {
          cursor
          node {
            ${CUSTOMER_LIST_FIELDS}
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
  `;

  const variables: Record<string, unknown> = {
    query: searchQuery || null,
  };
  if (before) {
    variables.last = last ?? 25;
    variables.before = before;
  } else {
    variables.first = first ?? 25;
    variables.after = after || null;
  }

  try {
    const data = await adminFetch<any>(query, variables);
    const customers = data.customers.edges.map((e: any) => mapListItem(e.node));
    return {
      customers,
      pageInfo: {
        hasNextPage: data.customers.pageInfo.hasNextPage,
        hasPreviousPage: data.customers.pageInfo.hasPreviousPage,
        startCursor: data.customers.pageInfo.startCursor,
        endCursor: data.customers.pageInfo.endCursor,
      },
    };
  } catch (error) {
    console.error("Error listing customers:", error);
    return {
      customers: [],
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null,
      },
    };
  }
}

export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  const query = `
    query GetCustomer($id: ID!) {
      customer(id: $id) {
        ${CUSTOMER_DETAIL_FIELDS}
      }
    }
  `;

  try {
    const data = await adminFetch<{ customer: any }>(query, { id });
    if (!data.customer) return null;
    const base = mapListItem(data.customer);
    return {
      ...base,
      note: data.customer.note ?? null,
      defaultAddress: data.customer.defaultAddress ?? null,
      addresses: data.customer.addresses ?? [],
      emailMarketingConsent: data.customer.emailMarketingConsent ?? null,
    };
  } catch (error) {
    console.error("Error fetching customer:", error);
    return null;
  }
}

export async function getCustomerByEmail(email: string): Promise<CustomerDetail | null> {
  // Reject anything that isn't a plausible email before composing the search
  // filter — prevents injecting extra search clauses (e.g. "OR email:*").
  if (!/^[^\s"\\@]+@[^\s"\\@]+\.[^\s"\\@]+$/.test(email)) return null;
  const safeEmail = email.replace(/["\\]/g, "\\$&");

  const query = `
    query CustomerByEmail($query: String!) {
      customers(first: 1, query: $query) {
        edges {
          node {
            ${CUSTOMER_DETAIL_FIELDS}
          }
        }
      }
    }
  `;

  try {
    const data = await adminFetch<any>(query, {
      query: `email:"${safeEmail}"`,
    });
    const node = data.customers.edges[0]?.node;
    if (!node) return null;
    const base = mapListItem(node);
    return {
      ...base,
      note: node.note ?? null,
      defaultAddress: node.defaultAddress ?? null,
      addresses: node.addresses ?? [],
      emailMarketingConsent: node.emailMarketingConsent ?? null,
    };
  } catch (error) {
    console.error("Error fetching customer by email:", error);
    return null;
  }
}

export interface CustomerInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  note?: string;
  tags?: string[];
  emailMarketingOptIn?: boolean;
}

export async function createCustomer(
  input: CustomerInput
): Promise<{ success: boolean; customerId?: string; error?: string }> {
  const query = `
    mutation CustomerCreate($input: CustomerInput!) {
      customerCreate(input: $input) {
        customer { id }
        userErrors { field message }
      }
    }
  `;

  const customerInput: Record<string, unknown> = {};
  if (input.firstName !== undefined) customerInput.firstName = input.firstName;
  if (input.lastName !== undefined) customerInput.lastName = input.lastName;
  if (input.email !== undefined) customerInput.email = input.email;
  if (input.phone !== undefined && input.phone !== "") customerInput.phone = input.phone;
  if (input.note !== undefined) customerInput.note = input.note;
  if (input.tags !== undefined) customerInput.tags = input.tags;
  if (input.emailMarketingOptIn !== undefined) {
    customerInput.emailMarketingConsent = {
      marketingState: input.emailMarketingOptIn ? "SUBSCRIBED" : "NOT_SUBSCRIBED",
      marketingOptInLevel: input.emailMarketingOptIn ? "SINGLE_OPT_IN" : null,
    };
  }

  try {
    const data = await adminFetch<{
      customerCreate: {
        customer: { id: string } | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(query, { input: customerInput });

    if (data.customerCreate?.userErrors?.length) {
      return { success: false, error: data.customerCreate.userErrors[0].message };
    }
    if (!data.customerCreate?.customer) {
      return { success: false, error: "Failed to create customer" };
    }
    return { success: true, customerId: data.customerCreate.customer.id };
  } catch (error) {
    console.error("Error creating customer:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create customer",
    };
  }
}

export async function updateCustomer(
  id: string,
  input: CustomerInput
): Promise<{ success: boolean; error?: string }> {
  const query = `
    mutation CustomerUpdate($input: CustomerInput!) {
      customerUpdate(input: $input) {
        customer { id }
        userErrors { field message }
      }
    }
  `;

  const customerInput: Record<string, unknown> = { id };
  if (input.firstName !== undefined) customerInput.firstName = input.firstName;
  if (input.lastName !== undefined) customerInput.lastName = input.lastName;
  if (input.email !== undefined) customerInput.email = input.email;
  if (input.phone !== undefined) customerInput.phone = input.phone === "" ? null : input.phone;
  if (input.note !== undefined) customerInput.note = input.note;
  if (input.tags !== undefined) customerInput.tags = input.tags;

  try {
    const data = await adminFetch<{
      customerUpdate: {
        customer: { id: string } | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(query, { input: customerInput });

    if (data.customerUpdate?.userErrors?.length) {
      return { success: false, error: data.customerUpdate.userErrors[0].message };
    }
    if (!data.customerUpdate?.customer) {
      return { success: false, error: "Failed to update customer" };
    }

    if (input.emailMarketingOptIn !== undefined) {
      const consentMutation = `
        mutation CustomerEmailMarketingConsentUpdate($input: CustomerEmailMarketingConsentUpdateInput!) {
          customerEmailMarketingConsentUpdate(input: $input) {
            customer { id }
            userErrors { field message }
          }
        }
      `;
      const consentInput = {
        customerId: id,
        emailMarketingConsent: {
          marketingState: input.emailMarketingOptIn ? "SUBSCRIBED" : "UNSUBSCRIBED",
          marketingOptInLevel: input.emailMarketingOptIn ? "SINGLE_OPT_IN" : null,
        },
      };
      const consentData = await adminFetch<{
        customerEmailMarketingConsentUpdate: {
          customer: { id: string } | null;
          userErrors: { field: string[]; message: string }[];
        };
      }>(consentMutation, { input: consentInput });

      if (consentData.customerEmailMarketingConsentUpdate?.userErrors?.length) {
        return {
          success: false,
          error: consentData.customerEmailMarketingConsentUpdate.userErrors[0].message,
        };
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating customer:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update customer",
    };
  }
}

export async function deleteCustomer(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const query = `
    mutation CustomerDelete($input: CustomerDeleteInput!) {
      customerDelete(input: $input) {
        deletedCustomerId
        userErrors { field message }
      }
    }
  `;

  try {
    const data = await adminFetch<{
      customerDelete: {
        deletedCustomerId: string | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(query, { input: { id } });

    if (data.customerDelete?.userErrors?.length) {
      return { success: false, error: data.customerDelete.userErrors[0].message };
    }
    if (!data.customerDelete?.deletedCustomerId) {
      return { success: false, error: "Failed to delete customer" };
    }
    return { success: true };
  } catch (error) {
    console.error("Error deleting customer:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete customer",
    };
  }
}

export function customerGidToLegacyId(gid: string): string {
  return gid.split("/").pop() ?? "";
}
