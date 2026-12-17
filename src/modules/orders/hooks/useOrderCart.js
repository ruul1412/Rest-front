
import { useMemo, useState } from "react";

import {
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
  products = [],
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
      return Math.max(0, Math.floor(Number(descManual) || 0));
    }

    return descAuto;
  }, [isLlevar, descMode, descManual, descAuto]);

  // ── AGREGAR PRODUCTO ───────────────────────────────

  const addToCart = (product, variantId) => {
    if (!product) return;

    if (product.is_available === false) return;

    const isAdicional = product.role_code === "ADD_ON";
    const isMain = product.menu_role === "MAIN";
    const isEntry = product.menu_role === "ENTRY";

    const hasVariants = product.type_code === "variants";

    if (hasVariants && !variantId) return;
    if (!hasVariants && variantId) return;

    // Los platos principales del menú no admiten variantes.
    if (isMain && variantId) return;

    const variant = hasVariants
      ? product.variants?.find((v) => v.id === variantId)
      : null;

    if (hasVariants && !variant) return;

    if (variant) {
      if (variant.is_available === false) return;

      if (
        variant.has_stock &&
        Number(variant.stock ?? 0) <= 0
      ) {
        return;
      }
    }

    const slotId = isAdicional
      ? null
      : getMenuSlotId(product, menu);

    const menuEntryId = isAdicional
      ? null
      : getMenuEntryId(product, menu);

    // Validar plato principal.
    if (isMain) {
      if (!slotId) return;

      const slot = menu?.slots?.find(
        (s) => s.id === slotId
      );

      if (!slot || slot.is_available === false) return;

      if (
        slot.has_stock &&
        Number(slot.stock_current ?? 0) <= 0
      ) {
        return;
      }
    }

    // Validar entrada.
    if (isEntry && !menuEntryId) return;

    if (
      !isAdicional &&
      !["NONE", "MAIN", "ENTRY"].includes(product.menu_role)
    ) {
      return;
    }

    const unitPrice = Number(
      getUnitPrice(product, variantId, menu)
    );

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return;
    }

    const key = `${product.id}_${variantId ?? ""}`;
    const isMenuProd = Boolean(slotId);

    let availableStock = null;

    if (isMain) {
      const slot = menu?.slots?.find(
        (s) => s.id === slotId
      );

      if (slot?.has_stock) {
        availableStock = Number(slot.stock_current ?? 0);
      }
    } else if (variant?.has_stock) {
      availableStock = Number(variant.stock ?? 0);
    }

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.key === key
      );

      if (existing) {
        if (
          availableStock !== null &&
          existing.quantity >= availableStock
        ) {
          return prev;
        }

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

          role_code: product.role_code,
          menu_role: product.menu_role,
          type_code: product.type_code,

          variant_id: variantId ?? null,
          variant_name: variant?.name ?? null,

          menu_slot_id: slotId,
          menu_entry_id: menuEntryId,

          unit_price: unitPrice,
          quantity: 1,
          notes: "",

          allow_addons: product.allow_addons === true,

          entryQtys: isMenuProd
            ? Object.fromEntries(
                entries.map((entry) => [entry.id, 0])
              )
            : undefined,

          soloSegundo: false,
          adicionales: [],
        },
      ];
    });
  };

  // ── ACTUALIZAR CANTIDAD ────────────────────────────

  const updateQty = (key, delta) => {
    const safeDelta = Number(delta);

    if (!Number.isInteger(safeDelta)) return;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;

          const newQuantity = item.quantity + safeDelta;

          if (newQuantity <= 0) {
            return { ...item, quantity: 0 };
          }

          let remaining = newQuantity;

          const updatedEntryQtys = item.entryQtys
            ? Object.fromEntries(
                Object.entries(item.entryQtys).map(
                  ([entryId, quantity]) => {
                    const safeQty = Math.min(
                      Number(quantity),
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
        .filter((item) => item.quantity > 0)
    );
  };

  // ── NOTAS ──────────────────────────────────────────

  const updateNote = (key, note) =>
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, notes: note }
          : item
      )
    );

  // ── ELIMINAR PRODUCTO ──────────────────────────────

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

  const updateEntryQty = (key, entryId, requestedQty) => {
    const requested = Number(requestedQty);

    if (!Number.isInteger(requested)) return;

    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        const current = item.entryQtys ?? {};

        const assignedToOthers = Object.entries(current)
          .filter(([id]) => id !== entryId)
          .reduce(
            (total, [, quantity]) =>
              total + Number(quantity),
            0
          );

        const maxForThisEntry = Math.max(
          0,
          item.quantity - assignedToOthers
        );

        const safeQty = Math.min(
          Math.max(0, requested),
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
  };

  // ── AGREGAR ADICIONAL ──────────────────────────────

  const addAdicional = (key, productId) =>
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        if (!item.allow_addons) return item;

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
        if (product.is_available === false) return item;
        if (product.role_code !== "ADD_ON") return item;

        // El schema actual no permite variantes en adicionales anidados.
        if (product.type_code !== "simple") return item;

        const unitPrice = Number(product.sale_price);

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          return item;
        }

        return {
          ...item,
          adicionales: [
            ...(item.adicionales ?? []),
            {
              product_id: product.id,
              product_name: product.name,
              quantity: 1,
              unit_price: unitPrice,
            },
          ],
        };
      })
    );

  // ── ACTUALIZAR CANTIDAD DE ADICIONAL ───────────────

  const updateAdicionalQty = (key, productId, qty) => {
    const requested = Number(qty);

    if (!Number.isInteger(requested)) return;

    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;

        const list = item.adicionales ?? [];
        const safeQty = Math.max(0, requested);

        if (safeQty === 0) {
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
              ? { ...adicional, quantity: safeQty }
              : adicional
          ),
        };
      })
    );
  };

  // ── TOTALES ────────────────────────────────────────

  const subtotal = useMemo(
    () => calcCartSubtotal(cart, entries, products),
    [cart, entries, products]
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
