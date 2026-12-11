import { useState } from "react";
import { Plus } from "lucide-react";
import { getUnitPrice } from "../../utils/orderHelpers";

export default function ProductCard({ product, menu, onAdd }) {
  const [variantId, setVariantId] = useState(
    product.variants?.length > 0
      ? product.variants[0].id
      : null
  );

  const slot = menu?.slots?.find(
    s => s.product_id === product.id
  );

  const isMenu = !!slot;
  const price = getUnitPrice(product, variantId, menu);

  const noStock = isMenu && (
    !slot.is_available ||
    (
      slot.has_stock &&
      Number(slot.stock_current ?? 0) <= 0
    )
  );

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
        noStock
          ? "opacity-40 bg-gray-50 border-gray-100 cursor-not-allowed"
          : isMenu
            ? "bg-blue-50 border-blue-100 cursor-pointer hover:border-blue-300 hover:shadow-sm active:scale-[0.98]"
            : "bg-white border-gray-100 cursor-pointer hover:border-orange-200 hover:shadow-sm active:scale-[0.98]"
      }`}
    >
      <div className="flex-1 min-w-0">
        {isMenu && (
          <p className={`text-xs font-medium mb-0.5 ${
            noStock ? "text-red-500" : "text-blue-500"
          }`}>
            {noStock
              ? (
                  !slot.is_available
                    ? "Menú · Inhabilitado"
                    : "Menú · Agotado"
                )
              : slot.has_stock
                ? `Menú · ${slot.stock_current} disp.`
                : "Menú · Disponible"
            }
          </p>
        )}

        <p className="text-base font-semibold text-gray-800 leading-tight">
          {product.name}
        </p>

        {product.variants?.length > 0 && (
          <select
            value={variantId ?? ""}
            onChange={e => {
              e.stopPropagation();
              setVariantId(e.target.value);
            }}
            onClick={e => e.stopPropagation()}
            className="mt-1.5 w-full sm:w-56 text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none"
          >
            {product.variants.map(v => (
              <option key={v.id} value={v.id}>
                {v.name} · S/{Number(v.price).toFixed(2)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-base font-bold text-orange-500">
          S/{Number(price).toFixed(2)}
        </span>

        <button
          onClick={() => !noStock && onAdd(product, variantId)}
          disabled={noStock}
          className="w-8 h-8 rounded-lg bg-orange-500 hover:bg-orange-600 flex items-center justify-center transition disabled:opacity-40"
        >
          <Plus size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
}
