
import api from "../../../shared/services/apiClient";
import { normalizePagedResponse } from "../../../shared/services/normalizePagedResponse";

export const getCategories = async (page = 1, pageSize = 10) => {
  const res = await api.get("/categories", {
    params: { page, page_size: pageSize },
    preserveResponseEnvelope: true,
  });

  return normalizePagedResponse(res.data, page, pageSize);
};

export const getCategory = async (id) =>
  (await api.get(`/categories/${id}`)).data;

export const createCategory = async (data) =>
  (await api.post("/categories", data)).data;

export const updateCategory = async (id, data) =>
  (await api.put(`/categories/${id}`, data)).data;

export const changeCategoryStatus = async (id, isActive) =>
  (await api.patch(`/categories/${id}/status`, {
    is_active: isActive,
  })).data;

// Catálogo global de tipos de producto
export const getProductTypes = async () =>
  (await api.get("/product-types")).data;
