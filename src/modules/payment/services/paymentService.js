import api from "../../../shared/services/apiClient";

export const getPaymentByGroup  = async (groupId) => (await api.get(`/payments/groups/${groupId}`)).data;
export const processPayment     = async (groupId, data) => (await api.post(`/payments/groups/${groupId}`, data)).data;
export const cancelPayment      = async (groupId) => (await api.patch(`/payments/groups/${groupId}/cancel`)).data;

const printGroup = async (groupId, resource) => (
  await api.post(`/payments/groups/${groupId}/${resource}`, undefined, {
    preserveResponseEnvelope: true,
    suppressCrudPopup: true,
  })
).data;

export const printGroupOrder   = (groupId) => printGroup(groupId, "print-order");
export const printGroupReceipt = (groupId) => printGroup(groupId, "print-receipt");