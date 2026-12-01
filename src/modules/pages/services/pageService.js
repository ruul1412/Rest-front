import api from "../../../shared/services/apiClient";
import API_ROUTES from "../../../shared/services/apiRoutes";

const asPageList = (payload) => {
  const pages = Array.isArray(payload)
    ? payload
    : payload?.items ?? payload?.pages;

  if (!Array.isArray(pages)) {
    throw new Error("La respuesta de páginas no tiene un formato válido");
  }

  return pages;
};

export const getPages = async () => {
  const response = await api.get(API_ROUTES.pages.list);
  return asPageList(response.data);
};

export const getMyRolePages = async () => {
  const response = await api.get(API_ROUTES.rolePages.mine);
  return asPageList(response.data);
};

export const getRolePageOptions = async (roleCode) => {
  const response = await api.get(API_ROUTES.rolePages.byRole(roleCode));
  return asPageList(response.data);
};

export const createPage = async (page) =>
  (await api.post(API_ROUTES.pages.create, page)).data;

export const updatePage = async (id, page) =>
  (await api.put(API_ROUTES.pages.update(id), page)).data;

export const deletePage = async (id) =>
  (await api.delete(API_ROUTES.pages.delete(id))).data;

export const setRolePages = async (roleCode, pageIds) =>
  (
    await api.put(API_ROUTES.rolePages.update(roleCode), {
      page_ids: pageIds,
    })
  ).data;
