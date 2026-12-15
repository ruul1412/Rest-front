
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getUnitPrice } from "../../utils/orderHelpers";

export default function ProductCard({ product, menu, onAdd }) {
  const variants = product.variants ?? [];

  const [variantId, setVariantId] = useState(
    variants.length > 0 ? variants[0].id : null
  );

  useEffect(() => {
    setVariantId(
      variants.length > 0 ? variants[0].id : null
    );
  }, [product.id]);

  const slot = menu?.slots?.find(
    (s) => s.product_id === product.id
  );

  const isMenu = !!slot;

  const isVariantProduct = product.type_code === "variants";

  const selectedVariant = variants.find(
    (variant) => variant.id === variantId
  );

  const price = getUnitPrice(product, variantId, menu);

  const noStock =
    isMenu &&
    (
      !slot.is_available ||
      (
        slot.has_stock &&
        Number(slot.stock_current ?? 0) <= 0
      )
    );

  const noVariants =
    isVariantProduct && variants.length === 0;

  const invalidPrice =
    price === null ||
    price === undefined ||
    !Number.isFinite(Number(price));

  const canAdd =
    !noStock &&
    !noVariants &&
    !invalidPrice &&
    (!isVariantProduct || !!selectedVariant);

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
        !canAdd
          ? "opacity-50 bg-gray-50 border-gray-100"
          : isMenu
            ? "bg-blue-50 border-blue-100 hover:border-blue-300 hover:shadow-sm"
            : "bg-white border-gray-100 hover:border-orange-200 hover:shadow-sm"
      }`}
    >
      <div className="flex-1 min-w-0">
        {isMenu && (
          <p
            className={`text-xs font-medium mb-0.5 ${
              noStock ? "text-red-500" : "text-blue-500"
            }`}
          >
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

        {noVariants && (
          <p className="text-xs text-red-500 mt-1">
            Sin presentaciones disponibles
          </p>
        )}

        {variants.length > 0 && (
          <select
            value={variantId ?? ""}
            onChange={(e) => setVariantId(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 w-full sm:w-56 text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none"
          >
            {variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.name} · S/
                {Number(variant.price).toFixed(2)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-base font-bold text-orange-500">
          {invalidPrice ? "—" : `S/${Number(price).toFixed(2)}`}
        </span>

        <button
          type="button"
          onClick={() => {
            if (canAdd) {
              onAdd(product, variantId);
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
