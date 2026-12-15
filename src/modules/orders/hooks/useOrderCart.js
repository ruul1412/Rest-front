
import { useMemo, useState } from "react";

import {
  getSaleType,
  getUnitPrice,
  getMenuSlotId,
  getMenuEntryId,
  calcDescartables,
  calcCartSubtotal,
  calcTotalItems,
  PRECIO_DESCARTABLE,
} from "../utils/orderHelpers";

export default function useOrderCart({
  menu,
  entries = [],
  adicionalProducts = [],
  isLlevar,
}) {
  const [cart, setCart] = useState([]);
  const [descMode, setDescMode] = useState("auto");
  const [descManual, setDescManual] = useState(0);

  // ── DESCARTABLES ───────────────────────────────────

  const descAuto = useMemo(
    () => (isLlevar ? calcDescartables(cart) : 0),
    [cart, isLlevar]
  );

  const descFinal = useMemo(() => {
    if (!isLlevar) return 0;

    if (descMode === "propio") return 0;

    if (descMode === "manual") {
      return Math.max(0, Number(descManual) || 0);
    }

    return descAuto;
  }, [isLlevar, descMode, descManual, descAuto]);

  // ── AGREGAR PRODUCTO ───────────────────────────────

  const addToCart = (product, variantId) => {
    if (!product) return;

    // Los adicionales tienen su propio tipo de venta.
    const saleType =
      product.role_code === "ADD_ON"
        ? "adicional"
        : getSaleType(product, menu);

    // Evitar productos MAIN o ENTRY no seleccionados hoy.
    if (!saleType) return;

    const slotId = getMenuSlotId(product, menu);

    // Conservar la referencia de la entrada del menú.
    const menuEntryId =
      saleType === "entrada"
        ? getMenuEntryId(product, menu)
        : null;

    if (saleType === "entrada" && !menuEntryId) {
      return;
    }

    const unitPrice = getUnitPrice(
      product,
      variantId,
      menu
    );

    const variant = product.variants?.find(
      (v) => v.id === variantId
    );

    const key = `${product.id}_${variantId ?? ""}`;

    const isMenuProd = saleType === "menu";

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.key === key
      );

      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          key,
          product_id: product.id,
          product_name: product.name,

          variant_id: variantId ?? null,
          variant_name: variant?.name ?? null,

          menu_slot_id: slotId,
          menu_entry_id: menuEntryId,

          sale_type: saleType,
          unit_price: unitPrice,
          quantity: 1,
          notes: "",

          allow_addons:
            product.allow_addons === true,

          entryQtys: isMenuProd
            ? Object.fromEntries(
                entries.map((entry) => [
                  entry.id,
                  0,
                ])
              )
            : undefined,

          soloSegundo: false,
        },
      ];
    });
  };

  // ── ACTUALIZAR CANTIDAD ────────────────────────────

  const updateQty = (key, delta) =>
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;

          const newQuantity = item.quantity + delta;

          if (newQuantity <= 0) return item;

          let remaining = newQuantity;

          const updatedEntryQtys = item.entryQtys
            ? Object.fromEntries(
                Object.entries(item.entryQtys).map(
                  ([entryId, quantity]) => {
                    const safeQty = Math.min(
                      quantity,
                      remaining
                    );

                    remaining -= safeQty;

                    return [entryId, safeQty];
                  }
                )
              )
            : undefined;

          return {
            ...item,
            quantity: newQuantity,
            entryQtys: updatedEntryQtys,
          };
        })
        .filter((item) => {
          if (item.key !== key) return true;

          return item.quantity + delta > 0;
        })
    );

  // ── NOTAS ──────────────────────────────────────────

  const updateNote = (key, note) =>
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, notes: note }
          : item
      )
    );

  // ── ELIMINAR PRODUCTO ───────────────────────────────

  const removeItem = (key) =>
    setCart((prev) =>
      prev.filter((item) => item.key !== key)
    );

  // ── SOLO SEGUNDO ───────────────────────────────────

  const updateSoloSeg = (key, value) =>
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, soloSegundo: value }
          : item
      )
    );

  // ── ASIGNAR ENTRADAS ───────────────────────────────

  const updateEntryQty = (
    key,
    entryId,
    requestedQty
  ) =>
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        const current = item.entryQtys ?? {};

        const assignedToOthers = Object.entries(current)
          .filter(([id]) => id !== entryId)
          .reduce(
            (total, [, quantity]) => total + quantity,
            0
          );

        const maxForThisEntry = Math.max(
          0,
          item.quantity - assignedToOthers
        );

        const safeQty = Math.min(
          Math.max(0, Number(requestedQty) || 0),
          maxForThisEntry
        );

        return {
          ...item,
          entryQtys: {
            ...current,
            [entryId]: safeQty,
          },
        };
      })
    );

  // ── AGREGAR ADICIONAL ──────────────────────────────

  const addAdicional = (key, productId) =>
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        if (
          item.adicionales?.some(
            (adicional) =>
              adicional.product_id === productId
          )
        ) {
          return item;
        }

        const product = adicionalProducts.find(
          (p) => p.id === productId
        );

        if (!product) return item;

        return {
          ...item,
          adicionales: [
            ...(item.adicionales ?? []),
            {
              product_id: product.id,
              product_name: product.name,
              quantity: 1,
              unit_price: Number(product.sale_price),
            },
          ],
        };
      })
    );

  // ── ACTUALIZAR CANTIDAD DE ADICIONAL ───────────────

  const updateAdicionalQty = (
    key,
    productId,
    qty
  ) =>
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        const list = item.adicionales ?? [];

        if (qty <= 0) {
          return {
            ...item,
            adicionales: list.filter(
              (adicional) =>
                adicional.product_id !== productId
            ),
          };
        }

        return {
          ...item,
          adicionales: list.map((adicional) =>
            adicional.product_id === productId
              ? { ...adicional, quantity: qty }
              : adicional
          ),
        };
      })
    );

  // ── TOTALES ────────────────────────────────────────

  const subtotal = useMemo(
    () => calcCartSubtotal(cart),
    [cart]
  );

  const totalDesc = useMemo(
    () => descFinal * PRECIO_DESCARTABLE,
    [descFinal]
  );

  const totalFinal = subtotal + totalDesc;

  const totalItems = useMemo(
    () => calcTotalItems(cart),
    [cart]
  );

  return {
    cart,
    setCart,

    descMode,
    setDescMode,
    descManual,
    setDescManual,

    descAuto,
    descFinal,
    totalDesc,

    subtotal,
    totalFinal,
    totalItems,

    addToCart,
    updateQty,
    updateNote,
    removeItem,
    updateSoloSeg,
    updateEntryQty,

    addAdicional,
    updateAdicionalQty,
  };
}
