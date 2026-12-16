
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import {
  getUnitPrice,
  getMenuSlotId,
  getMenuEntryId,
} from "../../utils/orderHelpers";

export default function ProductCard({
  product,
  menu,
  onAdd,
}) {
  const variants = product.variants ?? [];

  const isMain = product.menu_role === "MAIN";
  const isEntry = product.menu_role === "ENTRY";

  const isMenuActive = menu?.is_active === true;

  // ── VARIANTES ─────────────────────────────────────

  const isVariantProduct = product.type_code === "variants";

  const requiresVariant =
    isVariantProduct && !isMain;

  const [variantId, setVariantId] = useState(
    requiresVariant && variants.length > 0
      ? variants[0].id
      : null
  );

  useEffect(() => {
    setVariantId(
      requiresVariant && variants.length > 0
        ? variants[0].id
        : null
    );
  }, [product.id, requiresVariant, variants.length]);

  const selectedVariant = variants.find(
    (variant) => variant.id === variantId
  );

  // ── DISPONIBILIDAD DEL MENÚ ───────────────────────

  const slot = isMain && isMenuActive
    ? menu.slots?.find(
        (s) =>
          s.product_id === product.id &&
          s.is_available === true
      )
    : null;

  const menuEntryId = isEntry
    ? getMenuEntryId(product, menu)
    : null;

  const isMenu = isMain;

  const noSlot = isMain && !slot;

  const noEntry = isEntry && !menuEntryId;

  const noStock =
    isMain &&
    slot &&
    slot.has_stock &&
    Number(slot.stock_current ?? 0) <= 0;

  // ── VALIDACIÓN DE VARIANTES ───────────────────────

  const noVariants =
    requiresVariant && variants.length === 0;

  const invalidMainVariants =
    isMain && isVariantProduct;

  // ── PRECIO ────────────────────────────────────────

  const price = getUnitPrice(
    product,
    requiresVariant ? variantId : null,
    menu
  );

  const invalidPrice =
    price === null ||
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0;

  // ── PERMITIR AGREGAR ──────────────────────────────

  const canAdd =
    !noSlot &&
    !noEntry &&
    !noStock &&
    !noVariants &&
    !invalidMainVariants &&
    !invalidPrice &&
    (!requiresVariant || !!selectedVariant);

  // ── TEXTO DE DISPONIBILIDAD ────────────────────────

  const availabilityText = (() => {
    if (isMain) {
      if (!isMenuActive) return "Menú · Inactivo";
      if (noSlot) return "Menú · No incluido";
      if (noStock) return "Menú · Agotado";

      return slot.has_stock
        ? `Menú · ${slot.stock_current} disp.`
        : "Menú · Disponible";
    }

    if (isEntry) {
      if (!isMenuActive) return "Entrada · Menú inactivo";
      if (noEntry) return "Entrada · No incluida";

      return "Entrada · Disponible";
    }

    return null;
  })();

  const unavailable =
    !canAdd;

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
        unavailable
          ? "opacity-50 bg-gray-50 border-gray-100"
          : isMenu
            ? "bg-blue-50 border-blue-100 hover:border-blue-300 hover:shadow-sm"
            : "bg-white border-gray-100 hover:border-orange-200 hover:shadow-sm"
      }`}
    >
      <div className="flex-1 min-w-0">

        {/* DISPONIBILIDAD */}
        {availabilityText && (
          <p
            className={`text-xs font-medium mb-0.5 ${
              unavailable
                ? "text-red-500"
                : isMenu
                  ? "text-blue-500"
                  : "text-green-600"
            }`}
          >
            {availabilityText}
          </p>
        )}

        {/* NOMBRE */}
        <p className="text-base font-semibold text-gray-800 leading-tight">
          {product.name}
        </p>

        {/* ERRORES DE VARIANTES */}
        {noVariants && (
          <p className="text-xs text-red-500 mt-1">
            Sin presentaciones disponibles
          </p>
        )}

        {invalidMainVariants && (
          <p className="text-xs text-red-500 mt-1">
            Los platos principales del menú no admiten variantes
          </p>
        )}

        {/* SELECTOR DE VARIANTES */}
        {requiresVariant && variants.length > 0 && (
          <select
            value={variantId ?? ""}
            onChange={(event) =>
              setVariantId(event.target.value)
            }
            onClick={(event) => event.stopPropagation()}
            className="mt-1.5 w-full sm:w-56 text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none"
          >
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
              >
                {variant.name} · S/
                {Number(variant.price).toFixed(2)}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* PRECIO Y BOTÓN */}
      <div className="flex items-center gap-3 shrink-0">

        <span className="text-base font-bold text-orange-500">
          {invalidPrice
            ? "—"
            : `S/${Number(price).toFixed(2)}`}
        </span>

        <button
          type="button"
          onClick={() => {
            if (canAdd) {
              onAdd(
                product,
                requiresVariant ? variantId : null
              );
            }
          }}
          disabled={!canAdd}
          className="w-8 h-8 rounded-lg bg-orange-500 hover:bg-orange-600 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={`Agregar ${product.name}`}
        >
          <Plus size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
}
