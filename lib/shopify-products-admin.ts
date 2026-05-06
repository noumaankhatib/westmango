/**
 * Shopify Admin API client for product CRUD with image and inventory support.
 * Reuses adminFetch from shopify-admin.ts.
 */

import { adminFetch } from "@/lib/shopify-admin";

export interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
}

export interface ProductListItem {
  id: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  vendor: string | null;
  productType: string | null;
  tags: string[];
  imageUrl: string | null;
  variantId: string | null;
  inventoryItemId: string | null;
  price: string;
  currencyCode: string;
  sku: string | null;
  inventoryQuantity: number | null;
  totalInventory: number;
  updatedAt: string;
}

export interface ProductDetail extends ProductListItem {
  descriptionHtml: string;
  images: ProductImage[];
  tracksInventory: boolean;
}

export interface ProductsPageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface PaginatedProducts {
  products: ProductListItem[];
  pageInfo: ProductsPageInfo;
}

const PRODUCT_LIST_FIELDS = `
  id
  title
  handle
  status
  vendor
  productType
  tags
  totalInventory
  updatedAt
  featuredImage { id url altText }
  variants(first: 1) {
    edges {
      node {
        id
        sku
        inventoryQuantity
        price
        inventoryItem { id }
      }
    }
  }
  priceRangeV2 {
    minVariantPrice { amount currencyCode }
  }
`;

const PRODUCT_DETAIL_FIELDS = `
  ${PRODUCT_LIST_FIELDS}
  descriptionHtml
  media(first: 20) {
    edges {
      node {
        ... on MediaImage {
          id
          image { url altText }
        }
      }
    }
  }
  variants(first: 1) {
    edges {
      node {
        id
        sku
        inventoryQuantity
        price
        inventoryItem { id tracked }
      }
    }
  }
`;

function mapListItem(node: any): ProductListItem {
  const variantNode = node.variants?.edges?.[0]?.node;
  const minPrice = node.priceRangeV2?.minVariantPrice;
  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    status: node.status,
    vendor: node.vendor || null,
    productType: node.productType || null,
    tags: node.tags ?? [],
    imageUrl: node.featuredImage?.url ?? null,
    variantId: variantNode?.id ?? null,
    inventoryItemId: variantNode?.inventoryItem?.id ?? null,
    price: variantNode?.price ?? minPrice?.amount ?? "0",
    currencyCode: minPrice?.currencyCode ?? "INR",
    sku: variantNode?.sku ?? null,
    inventoryQuantity: variantNode?.inventoryQuantity ?? null,
    totalInventory: node.totalInventory ?? 0,
    updatedAt: node.updatedAt,
  };
}

function mapDetail(node: any): ProductDetail {
  const base = mapListItem(node);
  const images: ProductImage[] = (node.media?.edges ?? [])
    .map((e: any) => e.node)
    .filter((n: any) => n && n.image)
    .map((n: any) => ({
      id: n.id,
      url: n.image.url,
      altText: n.image.altText ?? null,
    }));
  const variantNode = node.variants?.edges?.[0]?.node;
  return {
    ...base,
    descriptionHtml: node.descriptionHtml ?? "",
    images,
    tracksInventory: !!variantNode?.inventoryItem?.tracked,
  };
}

export async function listProducts(options: {
  first?: number;
  last?: number;
  after?: string;
  before?: string;
  query?: string;
} = {}): Promise<PaginatedProducts> {
  const { first, last, after, before, query: searchQuery } = options;

  const query = `
    query ListProducts($first: Int, $last: Int, $after: String, $before: String, $query: String) {
      products(first: $first, last: $last, after: $after, before: $before, sortKey: UPDATED_AT, reverse: true, query: $query) {
        edges {
          cursor
          node {
            ${PRODUCT_LIST_FIELDS}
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

  const variables: Record<string, unknown> = { query: searchQuery || null };
  if (before) {
    variables.last = last ?? 25;
    variables.before = before;
  } else {
    variables.first = first ?? 25;
    variables.after = after || null;
  }

  try {
    const data = await adminFetch<any>(query, variables);
    return {
      products: data.products.edges.map((e: any) => mapListItem(e.node)),
      pageInfo: {
        hasNextPage: data.products.pageInfo.hasNextPage,
        hasPreviousPage: data.products.pageInfo.hasPreviousPage,
        startCursor: data.products.pageInfo.startCursor,
        endCursor: data.products.pageInfo.endCursor,
      },
    };
  } catch (error) {
    console.error("Error listing products:", error);
    return {
      products: [],
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null,
      },
    };
  }
}

export async function getProductAdmin(id: string): Promise<ProductDetail | null> {
  const query = `
    query GetProduct($id: ID!) {
      product(id: $id) {
        ${PRODUCT_DETAIL_FIELDS}
      }
    }
  `;
  try {
    const data = await adminFetch<{ product: any }>(query, { id });
    if (!data.product) return null;
    return mapDetail(data.product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export interface ProductInput {
  title?: string;
  handle?: string;
  descriptionHtml?: string;
  status?: "ACTIVE" | "DRAFT" | "ARCHIVED";
  vendor?: string;
  productType?: string;
  tags?: string[];
  price?: string;
  sku?: string;
  inventoryQuantity?: number;
  trackInventory?: boolean;
}

let cachedLocationId: string | null = null;
async function getDefaultLocationId(): Promise<string | null> {
  if (cachedLocationId) return cachedLocationId;
  try {
    const data = await adminFetch<{ locations: { edges: { node: { id: string } }[] } }>(
      `query { locations(first: 1) { edges { node { id } } } }`
    );
    cachedLocationId = data.locations.edges[0]?.node?.id ?? null;
    return cachedLocationId;
  } catch (error) {
    console.error("Error fetching default location:", error);
    return null;
  }
}

async function setVariantPriceAndSku(
  productId: string,
  variantId: string,
  price?: string,
  sku?: string
): Promise<{ success: boolean; error?: string }> {
  if (price === undefined && sku === undefined) return { success: true };
  const mutation = `
    mutation VariantsBulkUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        productVariants { id }
        userErrors { field message }
      }
    }
  `;
  const variant: Record<string, unknown> = { id: variantId };
  if (price !== undefined) variant.price = price;
  if (sku !== undefined) variant.inventoryItem = { sku };

  try {
    const data = await adminFetch<{
      productVariantsBulkUpdate: {
        productVariants: { id: string }[] | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { productId, variants: [variant] });
    if (data.productVariantsBulkUpdate?.userErrors?.length) {
      return { success: false, error: data.productVariantsBulkUpdate.userErrors[0].message };
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Variant update failed" };
  }
}

async function setInventoryItemTracked(
  inventoryItemId: string,
  tracked: boolean
): Promise<void> {
  const mutation = `
    mutation InventoryItemUpdate($id: ID!, $input: InventoryItemUpdateInput!) {
      inventoryItemUpdate(id: $id, input: $input) {
        inventoryItem { id tracked }
        userErrors { field message }
      }
    }
  `;
  try {
    await adminFetch(mutation, { id: inventoryItemId, input: { tracked } });
  } catch (error) {
    console.error("Error setting inventory tracked:", error);
  }
}

async function setInventoryQuantity(
  inventoryItemId: string,
  quantity: number
): Promise<{ success: boolean; error?: string }> {
  const locationId = await getDefaultLocationId();
  if (!locationId) {
    return { success: false, error: "No Shopify location configured" };
  }
  const mutation = `
    mutation InventorySet($input: InventorySetQuantitiesInput!) {
      inventorySetQuantities(input: $input) {
        inventoryAdjustmentGroup { id }
        userErrors { field message }
      }
    }
  `;
  const input = {
    name: "available",
    reason: "correction",
    ignoreCompareQuantity: true,
    quantities: [
      {
        inventoryItemId,
        locationId,
        quantity,
      },
    ],
  };
  try {
    const data = await adminFetch<{
      inventorySetQuantities: {
        userErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { input });
    if (data.inventorySetQuantities?.userErrors?.length) {
      return { success: false, error: data.inventorySetQuantities.userErrors[0].message };
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Inventory update failed" };
  }
}

export async function createProductAdmin(
  input: ProductInput
): Promise<{ success: boolean; productId?: string; error?: string }> {
  const mutation = `
    mutation ProductCreate($input: ProductInput!) {
      productCreate(input: $input) {
        product {
          id
          variants(first: 1) {
            edges { node { id inventoryItem { id } } }
          }
        }
        userErrors { field message }
      }
    }
  `;

  const productInput: Record<string, unknown> = {};
  if (input.title !== undefined) productInput.title = input.title;
  if (input.handle !== undefined && input.handle !== "") productInput.handle = input.handle;
  if (input.descriptionHtml !== undefined) productInput.descriptionHtml = input.descriptionHtml;
  if (input.status !== undefined) productInput.status = input.status;
  if (input.vendor !== undefined) productInput.vendor = input.vendor;
  if (input.productType !== undefined) productInput.productType = input.productType;
  if (input.tags !== undefined) productInput.tags = input.tags;

  try {
    const data = await adminFetch<{
      productCreate: {
        product: {
          id: string;
          variants: { edges: { node: { id: string; inventoryItem: { id: string } | null } }[] };
        } | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { input: productInput });

    if (data.productCreate?.userErrors?.length) {
      return { success: false, error: data.productCreate.userErrors[0].message };
    }
    const product = data.productCreate?.product;
    if (!product) return { success: false, error: "Failed to create product" };

    const variant = product.variants?.edges?.[0]?.node;
    const variantId = variant?.id;
    const inventoryItemId = variant?.inventoryItem?.id;

    // Set price + SKU on the default variant
    if (variantId && (input.price !== undefined || input.sku !== undefined)) {
      const r = await setVariantPriceAndSku(product.id, variantId, input.price, input.sku);
      if (!r.success) return { success: false, productId: product.id, error: r.error };
    }

    // Enable inventory tracking + set quantity
    if (inventoryItemId) {
      const shouldTrack = input.trackInventory ?? true;
      await setInventoryItemTracked(inventoryItemId, shouldTrack);
      if (shouldTrack && input.inventoryQuantity !== undefined) {
        const r = await setInventoryQuantity(inventoryItemId, input.inventoryQuantity);
        if (!r.success) return { success: false, productId: product.id, error: r.error };
      }
    }

    return { success: true, productId: product.id };
  } catch (error) {
    console.error("Error creating product:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create product",
    };
  }
}

export async function updateProductAdmin(
  id: string,
  input: ProductInput,
  variantId?: string,
  inventoryItemId?: string
): Promise<{ success: boolean; error?: string }> {
  const mutation = `
    mutation ProductUpdate($input: ProductInput!) {
      productUpdate(input: $input) {
        product { id }
        userErrors { field message }
      }
    }
  `;
  const productInput: Record<string, unknown> = { id };
  if (input.title !== undefined) productInput.title = input.title;
  if (input.handle !== undefined && input.handle !== "") productInput.handle = input.handle;
  if (input.descriptionHtml !== undefined) productInput.descriptionHtml = input.descriptionHtml;
  if (input.status !== undefined) productInput.status = input.status;
  if (input.vendor !== undefined) productInput.vendor = input.vendor;
  if (input.productType !== undefined) productInput.productType = input.productType;
  if (input.tags !== undefined) productInput.tags = input.tags;

  try {
    const data = await adminFetch<{
      productUpdate: {
        product: { id: string } | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { input: productInput });
    if (data.productUpdate?.userErrors?.length) {
      return { success: false, error: data.productUpdate.userErrors[0].message };
    }
    if (!data.productUpdate?.product) {
      return { success: false, error: "Failed to update product" };
    }

    if (variantId && (input.price !== undefined || input.sku !== undefined)) {
      const r = await setVariantPriceAndSku(id, variantId, input.price, input.sku);
      if (!r.success) return r;
    }

    if (inventoryItemId) {
      if (input.trackInventory !== undefined) {
        await setInventoryItemTracked(inventoryItemId, input.trackInventory);
      }
      if (input.inventoryQuantity !== undefined) {
        const r = await setInventoryQuantity(inventoryItemId, input.inventoryQuantity);
        if (!r.success) return r;
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating product:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update product",
    };
  }
}

export async function deleteProductAdmin(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const mutation = `
    mutation ProductDelete($input: ProductDeleteInput!) {
      productDelete(input: $input) {
        deletedProductId
        userErrors { field message }
      }
    }
  `;
  try {
    const data = await adminFetch<{
      productDelete: {
        deletedProductId: string | null;
        userErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { input: { id } });
    if (data.productDelete?.userErrors?.length) {
      return { success: false, error: data.productDelete.userErrors[0].message };
    }
    if (!data.productDelete?.deletedProductId) {
      return { success: false, error: "Failed to delete product" };
    }
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete product",
    };
  }
}

/**
 * Upload an image and attach it to a product.
 * Three steps: stagedUploadsCreate → PUT to S3 → productCreateMedia.
 */
export async function uploadProductImage(
  productId: string,
  file: File
): Promise<{ success: boolean; error?: string }> {
  try {
    // 1) Get a staged upload URL
    const stagedMutation = `
      mutation StagedUploadsCreate($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets {
            url
            resourceUrl
            parameters { name value }
          }
          userErrors { field message }
        }
      }
    `;
    const stagedRes = await adminFetch<{
      stagedUploadsCreate: {
        stagedTargets: {
          url: string;
          resourceUrl: string;
          parameters: { name: string; value: string }[];
        }[];
        userErrors: { field: string[]; message: string }[];
      };
    }>(stagedMutation, {
      input: [
        {
          filename: file.name,
          mimeType: file.type || "image/jpeg",
          httpMethod: "POST",
          resource: "IMAGE",
          fileSize: String(file.size),
        },
      ],
    });

    if (stagedRes.stagedUploadsCreate?.userErrors?.length) {
      return { success: false, error: stagedRes.stagedUploadsCreate.userErrors[0].message };
    }
    const target = stagedRes.stagedUploadsCreate?.stagedTargets?.[0];
    if (!target) return { success: false, error: "No upload target returned" };

    // 2) POST the file to the staged URL
    const formData = new FormData();
    for (const param of target.parameters) {
      formData.append(param.name, param.value);
    }
    formData.append("file", file);

    const uploadResponse = await fetch(target.url, { method: "POST", body: formData });
    if (!uploadResponse.ok) {
      const text = await uploadResponse.text().catch(() => "");
      return {
        success: false,
        error: `Image upload failed (${uploadResponse.status}): ${text.slice(0, 200)}`,
      };
    }

    // 3) Attach the uploaded asset to the product
    const attachMutation = `
      mutation ProductCreateMedia($productId: ID!, $media: [CreateMediaInput!]!) {
        productCreateMedia(productId: $productId, media: $media) {
          media { ... on MediaImage { id } }
          mediaUserErrors { field message }
        }
      }
    `;
    const attachRes = await adminFetch<{
      productCreateMedia: {
        media: { id: string }[];
        mediaUserErrors: { field: string[]; message: string }[];
      };
    }>(attachMutation, {
      productId,
      media: [
        {
          originalSource: target.resourceUrl,
          mediaContentType: "IMAGE",
          alt: file.name,
        },
      ],
    });

    if (attachRes.productCreateMedia?.mediaUserErrors?.length) {
      return { success: false, error: attachRes.productCreateMedia.mediaUserErrors[0].message };
    }
    return { success: true };
  } catch (error) {
    console.error("Error uploading product image:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload image",
    };
  }
}

export async function deleteProductImage(
  productId: string,
  mediaId: string
): Promise<{ success: boolean; error?: string }> {
  const mutation = `
    mutation ProductDeleteMedia($productId: ID!, $mediaIds: [ID!]!) {
      productDeleteMedia(productId: $productId, mediaIds: $mediaIds) {
        deletedMediaIds
        mediaUserErrors { field message }
      }
    }
  `;
  try {
    const data = await adminFetch<{
      productDeleteMedia: {
        deletedMediaIds: string[];
        mediaUserErrors: { field: string[]; message: string }[];
      };
    }>(mutation, { productId, mediaIds: [mediaId] });
    if (data.productDeleteMedia?.mediaUserErrors?.length) {
      return { success: false, error: data.productDeleteMedia.mediaUserErrors[0].message };
    }
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete image",
    };
  }
}

export function productGidToLegacyId(gid: string): string {
  return gid.split("/").pop() ?? "";
}
