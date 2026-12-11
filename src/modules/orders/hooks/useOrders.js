
// import { useState, useEffect, useCallback } from "react";

// import {
//   getGroups,
//   createGroup,
//   closeGroup,
//   cancelGroup,
//   createOrder,
//   updateOrderStatus,
//   getOrderCatalog,
// } from "../services/orderService";

// import { getTables } from "../../tables/services/tableService";
// import { getMenuToday } from "../../menu/services/menuService";
// import { getCategories } from "../../categories/services/categoryService";

// export function useOrders() {
//   const [groups, setGroups] = useState([]);
//   const [tables, setTables] = useState([]);
//   const [menu, setMenu] = useState(null);
//   const [products, setProducts] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const load = useCallback(async () => {
//     setLoading(true);

//     try {
//       const [
//         abiertos,
//         cerrados,
//         tableResp,
//         productResp,
//         categoryResp,
//       ] = await Promise.all([
//         getGroups("abierto"),
//         getGroups("cerrado"),
//         getTables(1, 100),
//         getOrderCatalog(),
//         getCategories(1, 100),
//       ]);

//       const normalizedTables = Array.isArray(tableResp)
//         ? tableResp
//         : tableResp?.items ?? [];

//       const normalizedProducts = Array.isArray(productResp)
//         ? productResp
//         : productResp?.items ?? [];

//       const normalizedCategories = Array.isArray(categoryResp)
//         ? categoryResp
//         : categoryResp?.items ?? [];

//       setGroups([...(abiertos ?? []), ...(cerrados ?? [])]);
//       setTables(normalizedTables);
//       setProducts(normalizedProducts);
//       setCategories(normalizedCategories);

//       try {
//         setMenu(await getMenuToday());
//       } catch {
//         setMenu(null);
//       }
//     } catch (e) {
//       console.error("Error al cargar los datos de órdenes:", e);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     void Promise.resolve().then(load);
//   }, [load]);

//   const openGroup = async (data) => {
//     const g = await createGroup(data);
//     await load();
//     return g;
//   };

//   const close = async (id) => {
//     await closeGroup(id);
//     await load();
//   };

//   const cancel = async (id) => {
//     await cancelGroup(id);
//     await load();
//   };

//   const addOrder = async (groupId, data) => {
//     await createOrder(groupId, data);
//     await load();
//   };

//   const changeStatus = async (id, status) => {
//     await updateOrderStatus(id, status);
//     await load();
//   };

//   const getGroupByTable = (tableId) =>
//     groups.find(
//       (g) => g.table_id === tableId && g.status === "abierto"
//     ) ?? null;

//   return {
//     groups,
//     tables,
//     menu,
//     products,
//     categories,
//     loading,
//     openGroup,
//     close,
//     cancel,
//     addOrder,
//     changeStatus,
//     getGroupByTable,
//     reload: load,
//   };
// }


import { useState, useEffect, useCallback } from "react";

import {
  getGroups,
  createGroup,
  closeGroup,
  cancelGroup,
  createOrder,
  updateOrderStatus,
  getOrderCatalog,
} from "../services/orderService";

import { getTables } from "../../tables/services/tableService";
import { getMenuToday } from "../../menu/services/menuService";
import { getCategories } from "../../categories/services/categoryService";

// Normaliza respuestas que pueden venir como array o como { items: [] }
const normalizeList = (response) =>
  Array.isArray(response) ? response : response?.items ?? [];

export function useOrders() {
  const [groups, setGroups] = useState([]);
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Cargar datos ──────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);

    try {
      const [
        abiertos,
        cerrados,
        tableResp,
        productResp,
        categoryResp,
        menuResp,
      ] = await Promise.all([
        getGroups("abierto"),
        getGroups("cerrado"),
        getTables(1, 100),
        getOrderCatalog(),
        getCategories(1, 100),
        getMenuToday().catch(() => null),
      ]);

      setGroups([...(abiertos ?? []), ...(cerrados ?? [])]);
      setTables(normalizeList(tableResp));
      setProducts(normalizeList(productResp));
      setCategories(normalizeList(categoryResp));
      setMenu(menuResp);
    } catch (error) {
      console.error("Error al cargar los datos de órdenes:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Carga inicial ─────────────────────────────────
  useEffect(() => {
    void load();
  }, [load]);

  // ── Operaciones de cuentas ────────────────────────
  const openGroup = useCallback(async (data) => {
    const group = await createGroup(data);
    await load();
    return group;
  }, [load]);

  const close = useCallback(async (id) => {
    await closeGroup(id);
    await load();
  }, [load]);

  const cancel = useCallback(async (id) => {
    await cancelGroup(id);
    await load();
  }, [load]);

  // ── Operaciones de pedidos ────────────────────────
  const addOrder = useCallback(async (groupId, data) => {
    await createOrder(groupId, data);
    await load();
  }, [load]);

  const changeStatus = useCallback(async (id, status) => {
    await updateOrderStatus(id, status);
    await load();
  }, [load]);

  // ── Buscar cuenta por mesa ────────────────────────
  const getGroupByTable = useCallback(
    (tableId) =>
      groups.find(
        (group) =>
          group.table_id === tableId &&
          group.status === "abierto"
      ) ?? null,
    [groups]
  );

  return {
    groups,
    tables,
    menu,
    products,
    categories,
    loading,

    openGroup,
    close,
    cancel,
    addOrder,
    changeStatus,

    getGroupByTable,
    reload: load,
  };
}
