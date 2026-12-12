export const PRECIO_DESCARTABLE = 1.00;

export function getSaleType(product, menu) {
  // Las entradas se venden por separado
  if (product.role_code === "MENU_ENTRY") {
    return "entrada";
  }

  const slot = menu?.slots?.find(
    s => s.product_id === product.id
  );

  return slot ? "menu" : "carta";
}


// ── PRECIO DEL PRODUCTO ───────────────────────────────────────────────────────

export function getUnitPrice(product, variantId, menu) {
  const slot = menu?.slots?.find(
    s => s.product_id === product.id
  );

  if (slot) return Number(slot.menu_price);

  if (variantId) {
    const variant = product.variants?.find(
      v => v.id === variantId
    );

    return variant
      ? Number(variant.price)
      : Number(product.sale_price);
  }

  return Number(product.sale_price);
}


export function getMenuSlotId(product, menu) {
  return menu?.slots?.find(
    s => s.product_id === product.id
  )?.id ?? null;
}

export function calcDescartables(cart) {
  let total = 0;

  cart.forEach(item => {
    if (item.sale_type === "menu") {
      total += item.quantity * (item.soloSegundo ? 1 : 2);
    } else if (item.sale_type === "carta") {
      total += item.quantity;
    }
  });

  return total;
}

export function calcAdicionalesTotal(item) {
  return (item.adicionales ?? []).reduce(
    (total, adicional) =>
      total + Number(adicional.unit_price) * adicional.quantity,
    0
  );
}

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
