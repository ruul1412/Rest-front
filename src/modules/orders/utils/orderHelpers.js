
export const PRECIO_DESCARTABLE = 1.00;

// ── TIPO DE VENTA ─────────────────────────────────────

export function getSaleType(product, menu) {
  if (!product || product.role_code !== "PRODUCT") {
    return null;
  }

  // Productos normales de carta.
  if (product.menu_role === "NONE") {
    return "carta";
  }

  // Platos principales: solo si están seleccionados en el menú.
  if (product.menu_role === "MAIN") {
    const slot = menu?.is_active
      ? menu.slots?.find(
          (s) =>
            s.product_id === product.id &&
            s.is_available
        )
      : null;

    return slot ? "menu" : null;
  }

  // Entradas: solo si están seleccionadas y activas.
  if (product.menu_role === "ENTRY") {
    const entry = menu?.is_active
      ? menu.entries?.find(
          (e) =>
            e.product_id === product.id &&
            e.is_active
        )
      : null;

    return entry ? "entrada" : null;
  }

  return null;
}

// ── PRECIO DEL PRODUCTO ───────────────────────────────

export function getUnitPrice(product, variantId, menu) {
  if (!product) return 0;

  // El precio del slot tiene prioridad para platos principales.
  if (product.menu_role === "MAIN") {
    const slot = menu?.slots?.find(
      (s) => s.product_id === product.id
    );

    if (slot) {
      return Number(slot.menu_price);
    }
  }

  // Precio de variante.
  if (variantId) {
    const variant = product.variants?.find(
      (v) => v.id === variantId
    );

    return variant
      ? Number(variant.price)
      : Number(product.sale_price ?? 0);
  }

  return Number(product.sale_price ?? 0);
}

// ── IDENTIFICADORES DEL MENÚ ──────────────────────────

export function getMenuSlotId(product, menu) {
  if (product?.menu_role !== "MAIN") {
    return null;
  }

  return (
    menu?.slots?.find(
      (s) => s.product_id === product.id
    )?.id ?? null
  );
}

export function getMenuEntryId(product, menu) {
  if (product?.menu_role !== "ENTRY") {
    return null;
  }

  return (
    menu?.entries?.find(
      (e) =>
        e.product_id === product.id &&
        e.is_active
    )?.id ?? null
  );
}

// ── DESCARTABLES ──────────────────────────────────────

export function calcDescartables(cart) {
  let total = 0;

  cart.forEach((item) => {
    if (item.sale_type === "menu") {
      total += item.quantity * (item.soloSegundo ? 1 : 2);
    } else if (item.sale_type === "carta") {
      total += item.quantity;
    }
  });

  return total;
}

// ── ADICIONALES ───────────────────────────────────────

export function calcAdicionalesTotal(item) {
  return (item.adicionales ?? []).reduce(
    (total, adicional) =>
      total +
      Number(adicional.unit_price) * adicional.quantity,
    0
  );
}

// ── TOTALES DEL CARRITO ───────────────────────────────

export function calcCartSubtotal(cart) {
  return cart.reduce(
    (total, item) =>
      total +
      Number(item.unit_price) * item.quantity +
      calcAdicionalesTotal(item),
    0
  );
}

export function calcTotalItems(cart) {
  return cart.reduce(
    (total, item) => total + item.quantity,
    0
  );
}
