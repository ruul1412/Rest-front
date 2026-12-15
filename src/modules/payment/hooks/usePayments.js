import { useState, useEffect, useCallback } from "react";
import {
  getGroupById,
  getGroups,
  getOrderById,
} from "../../orders/services/orderService";
import { getPaymentByGroup, processPayment, cancelPayment } from "../services/paymentService";

export function usePayments() {
  const [groups,  setGroups]  = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Cargamos grupos abiertos y cerrados (ambos pueden tener pago pendiente o ya pagado)
      const [open, closed] = await Promise.all([
        getGroups("abierto"),
        getGroups("cerrado"),
      ]);
      setGroups([...open, ...closed]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Devuelve el pago existente de un grupo (puede lanzar 404 si no tiene aún)
  const fetchPayment = async (groupId) => {
    try { return await getPaymentByGroup(groupId); }
    catch { return null; }
  };

  const fetchGroupDetails = async (groupId, fallbackOrders = []) => {
    try {
      const response = await getGroupById(groupId);
      const details = response?.group ?? response?.data ?? response;
      const sourceOrders = Array.isArray(details?.orders) &&
        details.orders.length > 0
        ? details.orders
        : fallbackOrders;

      const orders = await Promise.all(sourceOrders.map(async (order) => {
        const orderId = order.id ?? order.order_id;
        if (!orderId) return order;

        try {
          const orderResponse = await getOrderById(orderId);
          const orderDetails = orderResponse?.order ??
            orderResponse?.data ??
            orderResponse;

          return {
            ...order,
            ...orderDetails,
            items: orderDetails?.items ?? order.items ?? [],
          };
        } catch (error) {
          console.error(`Error al cargar el pedido ${orderId}:`, error);
          return order;
        }
      }));

      return { ...details, orders };
    } catch (error) {
      console.error(`Error al cargar el grupo ${groupId}:`, error);
      return null;
    }
  };

  const pay    = async (groupId, splits) => { await processPayment(groupId, { splits }); await load(); };
  const cancel = async (groupId)         => { await cancelPayment(groupId);              await load(); };

  return {
    groups,
    loading,
    fetchPayment,
    fetchGroupDetails,
    pay,
    cancel,
    reload: load,
  };
}