import { useState } from "react";
import { Plus } from "lucide-react";

export default function BebidaCard({ product, onAdd }) {
  const [expanded, setExpanded] = useState(false);

  const hasVariants = product.variants?.length > 0;

  const variants = [...(product.variants ?? [])].sort(
    (a, b) => (a.orden_num ?? 0) - (b.orden_num ?? 0)
  );

  const simplePrice = Number(product.sale_price ?? 0);

  const lowestPrice = hasVariants
    ? Math.min(...variants.map(v => Number(v.price)))
    : simplePrice;

  return (
    <div className="rounded-xl border border-gray-100 bg-white overflow-hidden transition-all hover:border-orange-200">

      <button
        type="button"
        onClick={() => hasVariants && setExpanded(prev => !prev)}
        className="w-full flex items-center gap-3 p-2.5 text-left"
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800">
            {product.name}
          </p>

          {hasVariants ? (
            <p className="text-xs text-gray-400 mt-0.5">
              {variants.length} presentaciones disponibles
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
              ? `Desde S/${lowestPrice.toFixed(2)}`
              : `S/${simplePrice.toFixed(2)}`
            }
          </span>
        </div>
      </button>

      {!hasVariants && (
        <div className="px-2.5 pb-2.5">
          <button
            type="button"
            onClick={() => onAdd(product, null)}
            className="w-full py-1.5 rounded-lg bg-orange-50 text-orange-600 text-xs font-semibold hover:bg-orange-100 transition"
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

          {variants.map(v => (
            <div
              key={v.id}
              className="flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-700">
                  {v.name}
                </p>

                <p className="text-xs font-bold text-orange-500">
                  S/{Number(v.price).toFixed(2)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onAdd(product, v.id)}
                className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition"
              >
                <Plus size={13} />
                Agregar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
