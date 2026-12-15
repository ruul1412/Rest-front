
import { useState } from "react";
import { Plus } from "lucide-react";

export default function BebidaCard({ product, onAdd }) {
  const [expanded, setExpanded] = useState(false);

  const variants = [...(product.variants ?? [])]
    .filter((variant) => variant.is_available !== false)
    .sort(
      (a, b) => (a.orden_num ?? 0) - (b.orden_num ?? 0)
    );

  const hasVariants = product.type_code === "variants";

  const simplePrice = Number(product.sale_price);

  const validSimplePrice =
    Number.isFinite(simplePrice) && simplePrice > 0;

  const lowestPrice = variants.length > 0
    ? Math.min(...variants.map((variant) => Number(variant.price)))
    : null;

  const validVariants = variants.filter(
    (variant) =>
      Number.isFinite(Number(variant.price)) &&
      Number(variant.price) >= 0
  );

  const availableLowestPrice = validVariants.length > 0
    ? Math.min(...validVariants.map((variant) => Number(variant.price)))
    : null;

  const canAddSimple = !hasVariants && validSimplePrice;

  return (
    <div className="rounded-xl border border-gray-100 bg-white overflow-hidden transition-all hover:border-orange-200">

      <button
        type="button"
        onClick={() => hasVariants && setExpanded((prev) => !prev)}
        disabled={!hasVariants}
        className="w-full flex items-center gap-3 p-2.5 text-left disabled:cursor-default"
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800">
            {product.name}
          </p>

          {hasVariants ? (
            <p className="text-xs text-gray-400 mt-0.5">
              {validVariants.length} presentaciones disponibles
            </p>
          ) : (
            <p className="text-xs text-gray-400 mt-0.5">
              Producto simple
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-bold text-orange-500">
            {hasVariants
              ? availableLowestPrice !== null
                ? `Desde S/${availableLowestPrice.toFixed(2)}`
                : "Sin disponibilidad"
              : validSimplePrice
                ? `S/${simplePrice.toFixed(2)}`
                : "Precio no disponible"}
          </span>
        </div>
      </button>

      {!hasVariants && (
        <div className="px-2.5 pb-2.5">
          <button
            type="button"
            disabled={!canAddSimple}
            onClick={() => canAddSimple && onAdd(product, null)}
            className="w-full py-1.5 rounded-lg bg-orange-50 text-orange-600 text-xs font-semibold hover:bg-orange-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Agregar al pedido
          </button>
        </div>
      )}

      {hasVariants && expanded && (
        <div className="border-t border-gray-100 bg-gray-50/70 px-3 py-2 space-y-2">

          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
            Selecciona una presentación
          </p>

          {validVariants.length === 0 ? (
            <p className="text-xs text-gray-400 py-2">
              No hay presentaciones disponibles.
            </p>
          ) : (
            validVariants.map((variant) => (
              <div
                key={variant.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-700">
                    {variant.name}
                  </p>

                  <p className="text-xs font-bold text-orange-500">
                    S/{Number(variant.price).toFixed(2)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAdd(product, variant.id)}
                  className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition"
                >
                  <Plus size={13} />
                  Agregar
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
