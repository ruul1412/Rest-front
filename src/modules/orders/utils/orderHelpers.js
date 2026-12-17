
export const PRECIO_DESCARTABLE = 1.00;

// ── PRECIOS ───────────────────────────────────────────

export function getUnitPrice(product, variantId, menu) {
  if (!product) return 0;

  if (product.menu_role === "MAIN") {
    const slot = menu?.is_active
      ? menu.slots?.find(
          (s) =>
            s.product_id === product.id &&
            s.is_available === true
        )
      : null;

    return slot ? Number(slot.menu_price) : 0;
  }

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
  if (!product || product.menu_role !== "MAIN") {
    return null;
  }

  if (!menu?.is_active) {
    return null;
  }

  const slot = menu.slots?.find(
    (s) =>
      s.product_id === product.id &&
      s.is_available === true
  );

  return slot?.id ?? null;
}

export function getMenuEntryId(product, menu) {
  if (!product || product.menu_role !== "ENTRY") {
    return null;
  }

  if (!menu?.is_active) {
    return null;
  }

  const entry = menu.entries?.find(
    (e) =>
      e.product_id === product.id &&
      e.is_active === true
  );

  return entry?.id ?? null;
}

// ── CONTAR PLATOS PRINCIPALES ─────────────────────────

export function calcMenuCount(cart) {
  return cart.reduce(
    (total, item) =>
      total +
      (item.menu_slot_id ? Number(item.quantity ?? 0) : 0),
    0
  );
}

// ── CALCULAR ENTRADAS GRATUITAS Y PAGADAS ─────────────

export function calcEntryTotals(cart, entries, products) {
  const menuCount = calcMenuCount(cart);

  let entryCount = 0;
  let freeRemaining = menuCount;
  let freeTotal = 0;
  let paidTotal = 0;

  const details = [];

  cart.forEach((item) => {
    if (!item.entryQtys) return;

    Object.entries(item.entryQtys).forEach(
      ([entryId, rawQuantity]) => {
        const quantity = Number(rawQuantity ?? 0);

        if (quantity <= 0) return;

        const entry = entries.find(
          (e) => e.id === entryId
        );

        if (!entry) return;

        const product = products.find(
          (p) => p.id === entry.product_id
        );

        const unitPrice = Number(
          product?.sale_price ?? 0
        );

        // Misma regla que aplica el backend.
        const freeQuantity = Math.min(
          Math.max(0, freeRemaining),
          quantity
        );

        const paidQuantity = quantity - freeQuantity;

        freeRemaining -= freeQuantity;
        entryCount += quantity;

        freeTotal += freeQuantity;
        paidTotal += paidQuantity * unitPrice;

        details.push({
          entry_id: entry.id,
          product_id: entry.product_id,
          product_name: entry.product_name,
          quantity,
          unit_price: unitPrice,
          free_quantity: freeQuantity,
          paid_quantity: paidQuantity,
          subtotal: paidQuantity * unitPrice,
        });
      }
    );
  });

  return {
    menuCount,
    entryCount,
    freeTotal,
    paidTotal,
    details,
  };
}

// ── DESCARTABLES ──────────────────────────────────────

export function calcDescartables(cart) {
  return cart.reduce((total, item) => {
    const quantity = Number(item.quantity ?? 0);

    if (item.menu_slot_id) {
      const descartablesPorPlato = item.soloSegundo ? 1 : 2;

      return total + quantity * descartablesPorPlato;
    }

    if (item.menu_entry_id) {
      return total;
    }

    if (item.role_code === "ADD_ON") {
      return total;
    }

    return total + quantity;
  }, 0);
}

// ── ADICIONALES ───────────────────────────────────────

export function calcAdicionalesTotal(adicionales = []) {
  return adicionales.reduce((total, adicional) => {
    const price = Number(adicional.unit_price ?? 0);
    const quantity = Number(adicional.quantity ?? 0);

    return total + price * quantity;
  }, 0);
}

// ── SUBTOTAL DEL CARRITO ──────────────────────────────

export function calcCartSubtotal(cart, entries = [], products = []) {
  const productsTotal = cart.reduce((total, item) => {
    const price = Number(item.unit_price ?? 0);
    const quantity = Number(item.quantity ?? 0);

    const adicionalesTotal = calcAdicionalesTotal(
      item.adicionales ?? []
    );

    return total + (price + adicionalesTotal) * quantity;
  }, 0);

  const entryTotals = calcEntryTotals(
    cart,
    entries,
    products
  );

  return productsTotal + entryTotals.paidTotal;
}

// ── TOTAL DE PRODUCTOS ────────────────────────────────

export function calcTotalItems(cart) {
  return cart.reduce((total, item) => {
    const quantity = Number(item.quantity ?? 0);

    const adicionales = (item.adicionales ?? []).reduce(
      (sum, adicional) =>
        sum + Number(adicional.quantity ?? 0) * quantity,
      0
    );

    const entradas = Object.values(
      item.entryQtys ?? {}
    ).reduce(
      (sum, entryQuantity) =>
        sum + Number(entryQuantity ?? 0),
      0
    );

    return total + quantity + adicionales + entradas;
  }, 0);
}

// ── TOTAL DE DESCARTABLES ─────────────────────────────

export function calcDescartablesTotal(cart) {
  return calcDescartables(cart) * PRECIO_DESCARTABLE;
}
