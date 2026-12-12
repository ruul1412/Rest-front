import { useMemo, useState } from "react";
import {
  getSaleType,
  getUnitPrice,
  getMenuSlotId,
  calcDescartables,
  calcCartSubtotal,
  calcTotalItems,
  PRECIO_DESCARTABLE,
} from "../utils/orderHelpers";

export default function useOrderCart({ menu, entries = [], adicionalProducts = [], isLlevar }) {
  const [cart, setCart] = useState([]);
  const [descMode, setDescMode] = useState("auto");
  const [descManual, setDescManual] = useState(0);

const descAuto = useMemo(
    () => isLlevar ? calcDescartables(cart) : 0,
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
const addToCart = (product, variantId) => {
    const key = `${product.id}_${variantId ?? ""}`;

    const saleType = getSaleType(product, menu);
    const unitPrice = getUnitPrice(product, variantId, menu);
    const slotId = getMenuSlotId(product, menu);

    const variant = product.variants?.find(
      v => v.id === variantId
    );

    const isMenuProd = saleType === "menu";

    setCart(prev => {
      const existing = prev.find(i => i.key === key);

      if (existing) {
        return prev.map(i =>
          i.key === key
            ? { ...i, quantity: i.quantity + 1 }
            : i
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
          sale_type: saleType,
          unit_price: unitPrice,
          quantity: 1,
          notes: "",

          // NUEVO: conservar la configuración de la categoría
          allow_addons: product.allow_addons === true,

          entryQtys: isMenuProd
            ? Object.fromEntries(
                entries.map(e => [e.id, 0])
              )
            : undefined,

          soloSegundo: false,
        },
      ];
    });
  };
const updateQty = (key, delta) =>
    setCart(prev =>
      prev
        .map(i =>
          i.key === key
            ? {
                ...i,
                quantity: i.quantity + delta,
                entryQtys: i.entryQtys
                  ? Object.fromEntries(
                      Object.entries(i.entryQtys).map(
                        ([k, v]) => [
                          k,
                          Math.min(v, i.quantity + delta),
                        ]
                      )
                    )
                  : undefined,
              }
            : i
        )
        .filter(i => i.quantity > 0)
    );


  const updateNote = (key, note) =>
    setCart(prev =>
      prev.map(i =>
        i.key === key ? { ...i, notes: note } : i
      )
    );


  const removeItem = key =>
    setCart(prev => prev.filter(i => i.key !== key));


  const updateSoloSeg = (key, val) =>
    setCart(prev =>
      prev.map(i =>
        i.key === key
          ? { ...i, soloSegundo: val }
          : i
      )
    );
const updateEntryQty = (key, entryId, requestedQty) =>
    setCart(prev =>
      prev.map(item => {
        if (item.key !== key) return item;

        const current = item.entryQtys ?? {};
        const assignedToOthers = Object.entries(current)
          .filter(([id]) => id !== entryId)
          .reduce((total, [, quantity]) => total + quantity, 0);

        const maxForThisEntry = Math.max(0, item.quantity - assignedToOthers);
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
const addAdicional = (key, productId) =>
    setCart(prev =>
      prev.map(i => {
        if (i.key !== key) return i;

        if (
          i.adicionales?.some(
            a => a.product_id === productId
          )
        ) {
          return i;
        }

        const product = adicionalProducts.find(
          p => p.id === productId
        );

        if (!product) return i;

        return {
          ...i,
          adicionales: [
            ...(i.adicionales ?? []),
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


  // ── ACTUALIZAR CANTIDAD DE ADICIONAL ──────────────────────────────────────

  const updateAdicionalQty = (key, productId, qty) =>
    setCart(prev =>
      prev.map(i => {
        if (i.key !== key) return i;

        const list = i.adicionales ?? [];

        if (qty <= 0) {
          return {
            ...i,
            adicionales: list.filter(
              a => a.product_id !== productId
            ),
          };
        }

        return {
          ...i,
          adicionales: list.map(a =>
            a.product_id === productId
              ? { ...a, quantity: qty }
              : a
          ),
        };
      })
    );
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
