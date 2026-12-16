
import { useMemo, useState } from "react";
import { Plus, Minus, Trash2, FileText } from "lucide-react";

export default function CartItem({
  item,
  entries = [],
  onQty,
  onNote,
  onRemove,
  onEntryQty,
  onSoloSegundo,
  isLlevar,
  adicionalProducts = [],
  onAddAdicional,
  onAdicionalQty,
}) {
  const [showNote, setShowNote] = useState(!!item.notes);

  // ── IDENTIFICAR PRODUCTO ──────────────────────────

  const isMenu = Boolean(item.menu_slot_id);

  const entradasAsignadas = useMemo(
    () =>
      Object.values(item.entryQtys ?? {}).reduce(
        (total, quantity) => total + Number(quantity || 0),
        0
      ),
    [item.entryQtys]
  );

  const entradasDisponibles = Math.max(
    0,
    item.quantity - entradasAsignadas
  );

  // ── ADICIONALES ───────────────────────────────────

  const adicionales = item.adicionales ?? [];

  const adicionalesTotal = adicionales.reduce(
    (total, adicional) =>
      total +
      Number(adicional.unit_price || 0) *
        Number(adicional.quantity || 0),
    0
  );

  const adicionalesDisponibles = adicionalProducts.filter(
    (product) =>
      !adicionales.some(
        (adicional) => adicional.product_id === product.id
      )
  );

  // El adicional se cobra por cada unidad del producto principal.
  const precioTotal =
    (
      Number(item.unit_price || 0) +
      adicionalesTotal
    ) * Number(item.quantity || 0);

  // ── RENDER ────────────────────────────────────────

  return (
    <div className="py-2 border-b border-gray-100 last:border-0 space-y-1.5">

      {/* PRODUCTO */}
      <div className="space-y-1">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800 leading-tight break-words">
            {item.product_name}
          </p>

          {item.variant_name && (
            <p className="text-xs text-gray-400">
              {item.variant_name}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 justify-end">
          <button
            type="button"
            onClick={() => onQty(item.key, -1)}
            className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition"
            aria-label="Disminuir cantidad"
          >
            <Minus size={9} />
          </button>

          <span className="text-sm font-bold w-4 text-center">
            {item.quantity}
          </span>

          <button
            type="button"
            onClick={() => onQty(item.key, 1)}
            className="w-5 h-5 rounded-md bg-orange-100 flex items-center justify-center text-orange-600 hover:bg-orange-200 transition"
            aria-label="Aumentar cantidad"
          >
            <Plus size={9} />
          </button>

          <button
            type="button"
            onClick={() => onRemove(item.key)}
            className="w-5 h-5 rounded-md flex items-center justify-center text-red-400 hover:bg-red-50 transition ml-0.5"
            aria-label="Eliminar producto"
          >
            <Trash2 size={9} />
          </button>
        </div>
      </div>

      {/* NOTA Y PRECIO */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowNote((previous) => !previous)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition min-w-0"
        >
          <FileText size={10} />

          <span className="truncate max-w-[100px]">
            {item.notes || "Nota"}
          </span>
        </button>

        <span className="text-sm font-bold text-orange-500 shrink-0">
          S/{precioTotal.toFixed(2)}
        </span>
      </div>

      {/* CAMPO DE NOTAS */}
      {showNote && (
        <input
          autoFocus
          value={item.notes ?? ""}
          onChange={(event) =>
            onNote(item.key, event.target.value)
          }
          placeholder="Ej: sin cebolla..."
          className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-orange-300"
        />
      )}

      {/* ENTRADAS DEL MENÚ */}
      {isMenu && entries.length > 0 && (
        <div className="mt-1 space-y-1 pl-1 border-l-2 border-blue-100">
          <p className="text-xs font-semibold text-blue-500">
            Entradas ({entradasAsignadas}/{item.quantity})
          </p>

          {entries.map((entry) => {
            const quantity = item.entryQtys?.[entry.id] ?? 0;

            return (
              <div key={entry.id} className="space-y-0.5">
                <span className="text-xs text-gray-500 break-words block">
                  {entry.product_name}
                </span>

                <div className="flex items-center gap-1 justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onEntryQty(
                        item.key,
                        entry.id,
                        Math.max(0, quantity - 1)
                      )
                    }
                    disabled={quantity === 0}
                    className="w-4 h-4 rounded bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 disabled:opacity-30 transition"
                    aria-label="Disminuir entrada"
                  >
                    <Minus size={7} />
                  </button>

                  <span className="text-xs font-bold w-3 text-center">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onEntryQty(
                        item.key,
                        entry.id,
                        quantity + 1
                      )
                    }
                    disabled={entradasDisponibles === 0}
                    className="w-4 h-4 rounded bg-blue-100 flex items-center justify-center text-blue-500 hover:bg-blue-200 disabled:opacity-30 transition"
                    aria-label="Aumentar entrada"
                  >
                    <Plus size={7} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADICIONALES */}
      {item.allow_addons === true &&
        (adicionales.length > 0 ||
          adicionalesDisponibles.length > 0) && (
          <div className="mt-1 space-y-1 pl-1 border-l-2 border-orange-100">
            <div className="flex items-center justify-between gap-1">
              <p className="text-xs font-semibold text-orange-500">
                Adicionales
              </p>

              {adicionalesDisponibles.length > 0 && (
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) {
                      onAddAdicional(item.key, event.target.value);
                    }
                  }}
                  className="text-xs border border-gray-200 rounded-lg px-1 py-0.5 bg-white focus:outline-none max-w-[120px]"
                >
                  <option value="">+ agregar</option>

                  {adicionalesDisponibles.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} · S/
                      {Number(product.sale_price || 0).toFixed(2)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {adicionales.map((adicional) => (
              <div
                key={adicional.product_id}
                className="space-y-0.5"
              >
                <span className="text-xs text-gray-500 break-words block">
                  {adicional.product_name}
                </span>

                <div className="flex items-center gap-1 justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onAdicionalQty(
                        item.key,
                        adicional.product_id,
                        adicional.quantity - 1
                      )
                    }
                    className="w-4 h-4 rounded bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 transition"
                    aria-label="Disminuir adicional"
                  >
                    <Minus size={7} />
                  </button>

                  <span className="text-xs font-bold w-3 text-center">
                    {adicional.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onAdicionalQty(
                        item.key,
                        adicional.product_id,
                        adicional.quantity + 1
                      )
                    }
                    className="w-4 h-4 rounded bg-orange-100 flex items-center justify-center text-orange-500 hover:bg-orange-200 transition"
                    aria-label="Aumentar adicional"
                  >
                    <Plus size={7} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {/* SOLO SEGUNDO */}
      {isMenu && isLlevar && (
        <label className="flex items-center gap-1.5 cursor-pointer mt-0.5">
          <input
            type="checkbox"
            checked={!!item.soloSegundo}
            onChange={(event) =>
              onSoloSegundo(item.key, event.target.checked)
            }
            className="w-3 h-3 accent-orange-500"
          />

          <span className="text-xs text-gray-400">
            Solo segundo (1 desc.)
          </span>
        </label>
      )}
    </div>
  );
}
