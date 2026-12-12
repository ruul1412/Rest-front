
import api from "../../../shared/services/apiClient";
import { normalizePagedResponse } from "../../../shared/services/normalizePagedResponse";

// PRODUCTOS

export const getProducts = async (
  page = 1,
  pageSize = 10,
  categoryId = null,
  isActive = null,
  isAvailable = null
) => {
  const res = await api.get("/products", {
    params: {
      page,
      page_size: pageSize,
      ...(categoryId ? { category_id: categoryId } : {}),
      ...(isActive !== null ? { is_active: isActive } : {}),
      ...(isAvailable !== null ? { is_available: isAvailable } : {}),
    },
    preserveResponseEnvelope: true,
  });

  return normalizePagedResponse(res.data, page, pageSize);
};

export const getProductById = async (id) =>
  (await api.get(`/products/${id}`)).data;

// Los tipos de producto se devuelven como una lista directa.
export const getProductTypes = async () =>
  (await api.get("/product-types")).data;

export const createProduct = async (data) =>
  (await api.post("/products", data)).data;

export const updateProduct = async (id, data) =>
  (await api.put(`/products/${id}`, data)).data;

export const deleteProduct = async (id) =>
  (await api.delete(`/products/${id}`)).data;


// VARIANTES

export const getVariants = async (productId) =>
  (await api.get(`/products/${productId}/variants`)).data;

export const createVariant = async (productId, data) =>
  (await api.post(`/products/${productId}/variants`, data)).data;

export const updateVariant = async (productId, variantId, data) =>
  (await api.put(`/products/${productId}/variants/${variantId}`, data)).data;

export const deleteVariant = async (productId, variantId) =>
  (await api.delete(`/products/${productId}/variants/${variantId}`)).data;

export const restoreVariant = async (productId, variantId) =>
  (await api.patch(`/products/${productId}/variants/${variantId}/restore`)).data;

export const getProductRoles = async (productId) =>
  (await api.get(`/products/${productId}/roles`)).data;

export const syncProductRoles = async (productId, roleCodes) =>
  (await api.put(`/products/${productId}/roles`, {
    role_codes: roleCodes,
  })).data;