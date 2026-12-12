import { useMemo, useState } from "react";
import { Plus, Minus, Trash2, FileText } from "lucide-react";

export default function CartItem({
  item,
  entries,
  onQty,
  onNote,
  onRemove,
  onEntryQty,
  onSoloSegundo,
  isLlevar,
  adicionalProducts,
  onAddAdicional,
  onAdicionalQty,
}) {
  const [showNote, setShowNote] = useState(!!item.notes);

  const isMenu = item.sale_type === "menu";

  const entradasAsignadas = useMemo(
    () => Object.values(item.entryQtys ?? {}).reduce(
      (s, v) => s + v,
      0
    ),
    [item.entryQtys]
  );

  const entradasDisponibles = item.quantity - entradasAsignadas;

  const adicionales = item.adicionales ?? [];

  const adicionalesTotal = adicionales.reduce(
    (s, a) => s + a.unit_price * a.quantity,
    0
  );

  const adicionalesDisponibles = (adicionalProducts ?? [])
    .filter(p => !adicionales.some(a => a.product_id === p.id));

  return (
    <div className="py-2 border-b border-gray-100 last:border-0 space-y-1.5">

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
            onClick={() => onQty(item.key, -1)}
            className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition"
          >
            <Minus size={9} />
          </button>

          <span className="text-sm font-bold w-4 text-center">
            {item.quantity}
          </span>

          <button
            onClick={() => onQty(item.key, 1)}
            className="w-5 h-5 rounded-md bg-orange-100 flex items-center justify-center text-orange-600 hover:bg-orange-200 transition"
          >
            <Plus size={9} />
          </button>

          <button
            onClick={() => onRemove(item.key)}
            className="w-5 h-5 rounded-md flex items-center justify-center text-red-400 hover:bg-red-50 transition ml-0.5"
          >
            <Trash2 size={9} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowNote(s => !s)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition"
        >
          <FileText size={10} />
          <span className="truncate max-w-[80px]">
            {item.notes || "Nota"}
          </span>
        </button>

        <span className="text-sm font-bold text-orange-500">
          S/{(
            item.unit_price * item.quantity + adicionalesTotal
          ).toFixed(2)}
        </span>
      </div>

      {showNote && (
        <input
          autoFocus
          value={item.notes}
          onChange={e => onNote(item.key, e.target.value)}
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

          {entries.map(entry => {
            const qty = item.entryQtys?.[entry.id] ?? 0;

            return (
              <div key={entry.id} className="space-y-0.5">
                <span className="text-xs text-gray-500 break-words block">
                  {entry.product_name}
                </span>

                <div className="flex items-center gap-1 justify-end">
                  <button
                    onClick={() => onEntryQty(
                      item.key,
                      entry.id,
                      Math.max(0, qty - 1)
                    )}
                    disabled={qty === 0}
                    className="w-4 h-4 rounded bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 disabled:opacity-30 transition"
                  >
                    <Minus size={7} />
                  </button>

                  <span className="text-xs font-bold w-3 text-center">
                    {qty}
                  </span>

                  <button
                    onClick={() => onEntryQty(
                      item.key,
                      entry.id,
                      qty + 1
                    )}
                    disabled={entradasDisponibles === 0}
                    className="w-4 h-4 rounded bg-blue-100 flex items-center justify-center text-blue-500 hover:bg-blue-200 disabled:opacity-30 transition"
                  >
                    <Plus size={7} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADICIONALES: DEPENDEN DE LA CATEGORÍA DEL PRODUCTO PRINCIPAL */}
      {item.allow_addons === true && (
        adicionales.length > 0 || adicionalesDisponibles.length > 0
      ) && (
        <div className="mt-1 space-y-1 pl-1 border-l-2 border-orange-100">

          <div className="flex items-center justify-between gap-1">
            <p className="text-xs font-semibold text-orange-500">
              Adicionales
            </p>

            {adicionalesDisponibles.length > 0 && (
              <select
                value=""
                onChange={e => {
                  if (e.target.value) {
                    onAddAdicional(item.key, e.target.value);
                  }
                }}
                className="text-xs border border-gray-200 rounded-lg px-1 py-0.5 bg-white focus:outline-none max-w-[120px]"
              >
                <option value="">+ agregar</option>

                {adicionalesDisponibles.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} · S/{Number(p.sale_price).toFixed(2)}
                  </option>
                ))}
              </select>
            )}
          </div>

          {adicionales.map(ad => (
            <div key={ad.product_id} className="space-y-0.5">
              <span className="text-xs text-gray-500 break-words block">
                {ad.product_name}
              </span>

              <div className="flex items-center gap-1 justify-end">
                <button
                  onClick={() => onAdicionalQty(
                    item.key,
                    ad.product_id,
                    ad.quantity - 1
                  )}
                  className="w-4 h-4 rounded bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 transition"
                >
                  <Minus size={7} />
                </button>

                <span className="text-xs font-bold w-3 text-center">
                  {ad.quantity}
                </span>

                <button
                  onClick={() => onAdicionalQty(
                    item.key,
                    ad.product_id,
                    ad.quantity + 1
                  )}
                  className="w-4 h-4 rounded bg-orange-100 flex items-center justify-center text-orange-500 hover:bg-orange-200 transition"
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
            onChange={e => onSoloSegundo(
              item.key,
              e.target.checked
            )}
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
