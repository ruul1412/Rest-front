import api from "../../../shared/services/apiClient";

export const getPaymentByGroup  = async (groupId) => (await api.get(`/payments/groups/${groupId}`)).data;
export const processPayment     = async (groupId, data) => (await api.post(`/payments/groups/${groupId}`, data)).data;
export const cancelPayment      = async (groupId) => (await api.patch(`/payments/groups/${groupId}/cancel`)).data;

const postPrint = async (path) => (
  await api.post(path, undefined, {
    preserveResponseEnvelope: true,
    suppressCrudPopup: true,
  })
).data;

const getPrintPdf = async (path) => {
  const response = await api.get(path, {
    responseType: "blob",
    suppressCrudPopup: true,
  });

  return {
    blob: response.data,
    contentType: response.headers?.["content-type"] ?? "",
  };
};

export const printGroupOrder = (groupId) =>
  postPrint(`/payments/groups/${groupId}/print-order`);
export const getGroupOrderPdf = (groupId) =>
  getPrintPdf(`/payments/groups/${groupId}/print-order/pdf`);

export const printPaymentReceipt = (paymentId) =>
  postPrint(`/payments/${paymentId}/print-receipt`);
export const getPaymentReceiptPdf = (paymentId) =>
  getPrintPdf(`/payments/${paymentId}/print-receipt/pdf`);