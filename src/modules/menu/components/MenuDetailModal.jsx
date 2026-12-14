
import { useState } from "react";
import {
  X,
  Plus,
  Trash2,
  Pencil,
  BookOpen,
  UtensilsCrossed,
} from "lucide-react";

export default function MenuDetailModal({
  menu,
  products,
  onClose,
  onAddSlot,
  onEditSlot,
  onRemoveSlot,
  onAddEntry,
  onEditEntry,
  onRemoveEntry,
}) {
  const [tab, setTab] = useState("slots");

  const [slotForm, setSlotForm] = useState({
    product_id: "",
    menu_price: "",
    has_stock: false,
    stock_start: "",
    order_num: 1,
    is_available: true,
  });

  const [editingSlotId, setEditingSlotId] = useState(null);
  const [addingSlot, setAddingSlot] = useState(false);
  const [slotError, setSlotError] = useState("");

  const [entryForm, setEntryForm] = useState({
    product_id: "",
    order_num: 1,
    is_active: true,
  });

  const [editingEntryId, setEditingEntryId] = useState(null);
  const [addingEntry, setAddingEntry] = useState(false);
  const [entryError, setEntryError] = useState("");

  // -----------------------------------------
  // PRODUCTOS SEGÚN CONFIGURACIÓN DE CATEGORÍA
  // -----------------------------------------

  const menuProducts = products.filter(
    (p) => p.category?.menu_role === "MAIN"
  );

  const entryProducts = products.filter(
    (p) => p.category?.menu_role === "ENTRY"
  );

  const inputCls =
    "w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400";

  // -----------------------------------------
  // PLATOS PRINCIPALES
  // -----------------------------------------

  const resetSlotForm = () => {
    setSlotForm({
      product_id: "",
      menu_price: "",
      has_stock: false,
      stock_start: "",
      order_num: (menu.slots?.length ?? 0) + 1,
      is_available: true,
    });

    setEditingSlotId(null);
    setSlotError("");
  };

  const handleEditSlot = (slot) => {
    setEditingSlotId(slot.id);

    setSlotForm({
      product_id: slot.product_id,
      menu_price: String(slot.menu_price),
      has_stock: slot.has_stock,
      stock_start:
        slot.stock_start != null
          ? String(slot.stock_start)
          : "",
      order_num: slot.order_num,
      is_available: slot.is_available,
    });

    setSlotError("");
    setTab("slots");
  };

  const handleSaveSlot = async () => {
    setSlotError("");

    if (!slotForm.product_id) {
      setSlotError("Selecciona un plato principal.");
      return;
    }

    const price = Number(slotForm.menu_price);
    const orderNum = Number(slotForm.order_num);

    if (
      slotForm.menu_price === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setSlotError("El precio debe ser mayor a cero.");
      return;
    }

    if (!Number.isInteger(orderNum) || orderNum < 1) {
      setSlotError("El orden debe ser un número entero mayor a cero.");
      return;
    }

    if (
      slotForm.has_stock &&
      (
        slotForm.stock_start === "" ||
        !Number.isInteger(Number(slotForm.stock_start)) ||
        Number(slotForm.stock_start) < 0
      )
    ) {
      setSlotError("Ingresa un stock inicial válido.");
      return;
    }

    setAddingSlot(true);

    try {
      const payload = {
        menu_price: price,
        has_stock: slotForm.has_stock,
        stock_start: slotForm.has_stock
          ? Number(slotForm.stock_start)
          : null,
        order_num: orderNum,
      };

      if (editingSlotId) {
        payload.is_available = slotForm.is_available;

        await onEditSlot(editingSlotId, payload);
      } else {
        await onAddSlot(menu.id, {
          product_id: slotForm.product_id,
          ...payload,
        });
      }

      resetSlotForm();
    } catch (error) {
      setSlotError(
        error.response?.data?.detail ||
        (editingSlotId
          ? "No se pudo actualizar el plato."
          : "No se pudo agregar el plato.")
      );
    } finally {
      setAddingSlot(false);
    }
  };

  // -----------------------------------------
  // ENTRADAS
  // -----------------------------------------

  const resetEntryForm = () => {
    setEntryForm({
      product_id: "",
      order_num: (menu.entries?.length ?? 0) + 1,
      is_active: true,
    });

    setEditingEntryId(null);
    setEntryError("");
  };

  const handleEditEntry = (entry) => {
    setEditingEntryId(entry.id);

    setEntryForm({
      product_id: entry.product_id,
      order_num: entry.order_num,
      is_active: entry.is_active,
    });

    setEntryError("");
    setTab("entries");
  };

  const handleSaveEntry = async () => {
    setEntryError("");

    const orderNum = Number(entryForm.order_num);

    if (!editingEntryId && !entryForm.product_id) {
      setEntryError("Selecciona una entrada.");
      return;
    }

    if (!Number.isInteger(orderNum) || orderNum < 1) {
      setEntryError("El orden debe ser un número entero mayor a cero.");
      return;
    }

    setAddingEntry(true);

    try {
      if (editingEntryId) {
        await onEditEntry(editingEntryId, {
          order_num: orderNum,
          is_active: entryForm.is_active,
        });
      } else {
        await onAddEntry(menu.id, {
          product_id: entryForm.product_id,
          order_num: orderNum,
        });
      }

      resetEntryForm();
    } catch (error) {
      setEntryError(
        error.response?.data?.detail ||
        (editingEntryId
          ? "No se pudo actualizar la entrada."
          : "No se pudo agregar la entrada.")
      );
    } finally {
      setAddingEntry(false);
    }
  };

  // -----------------------------------------
  // RENDER
  // -----------------------------------------

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Menú — {menu.date}
            </h3>
            <p className="text-xs text-gray-400">
              {menu.notes ?? "Sin notas"}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* TABS */}
        <div className="flex border-b border-gray-100 shrink-0">
          {[
            {
              key: "slots",
              label: "Platos principales",
              icon: <UtensilsCrossed size={14} />,
            },
            {
              key: "entries",
              label: "Entradas",
              icon: <BookOpen size={14} />,
            },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition border-b-2 ${
                tab === t.key
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              {t.icon}
              {t.label}

              <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md">
                {t.key === "slots"
                  ? menu.slots?.length ?? 0
                  : menu.entries?.length ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">

          {/* PLATOS PRINCIPALES */}
          {tab === "slots" && (
            <>
              {(menu.slots ?? []).length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  Sin platos principales agregados
                </p>
              ) : (
                menu.slots.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {s.product_name}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        S/ {Number(s.menu_price).toFixed(2)}
                        {" · "}
                        {s.has_stock
                          ? `Stock: ${s.stock_current}/${s.stock_start}`
                          : "Sin control de stock"}
                        {" · "}
                        Orden: {s.order_num}
                      </p>

                      <span
                        className={`inline-block mt-1 text-xs font-medium ${
                          s.is_available
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {s.is_available ? "Disponible" : "No disponible"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleEditSlot(s)}
                      className="text-blue-400 hover:text-blue-600 transition"
                      title="Editar plato"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      onClick={() => onRemoveSlot(s.id)}
                      className="text-red-400 hover:text-red-600 transition"
                      title="Eliminar plato"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}

              {/* FORMULARIO DE PLATOS */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase">
                  {editingSlotId
                    ? "Editar plato principal"
                    : "Agregar plato principal"}
                </p>

                {slotError && (
                  <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
                    {slotError}
                  </p>
                )}

                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Producto
                  </label>

                  <select
                    className={inputCls}
                    value={slotForm.product_id}
                    disabled={!!editingSlotId}
                    onChange={(e) => {
                      const productId = e.target.value;

                      const selected = menuProducts.find(
                        (p) => p.id === productId
                      );

                      setSlotForm((f) => ({
                        ...f,
                        product_id: productId,
                        menu_price:
                          selected?.sale_price != null
                            ? String(selected.sale_price)
                            : "",
                      }));
                    }}
                  >
                    <option value="">
                      Selecciona plato principal
                    </option>

                    {menuProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  {menuProducts.length === 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      No hay productos en categorías configuradas como platos principales.
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Precio del menú (S/)
                  </label>

                  <input
                    className={inputCls}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Ej: 12.00"
                    value={slotForm.menu_price}
                    onChange={(e) =>
                      setSlotForm((f) => ({
                        ...f,
                        menu_price: e.target.value,
                      }))
                    }
                  />
                </div>

                {/* CONTROL DE STOCK */}
                <div className="rounded-xl border border-gray-200 p-3 space-y-3">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Controlar stock
                      </p>
                      <p className="text-xs text-gray-400">
                        Limitar las unidades disponibles del plato.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={slotForm.has_stock}
                      onChange={(e) =>
                        setSlotForm((f) => ({
                          ...f,
                          has_stock: e.target.checked,
                          stock_start: e.target.checked
                            ? f.stock_start
                            : "",
                        }))
                      }
                      className="w-4 h-4 accent-orange-500"
                    />
                  </label>

                  {slotForm.has_stock && (
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">
                        Stock inicial
                      </label>

                      <input
                        className={inputCls}
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Ej: 20"
                        value={slotForm.stock_start}
                        onChange={(e) =>
                          setSlotForm((f) => ({
                            ...f,
                            stock_start: e.target.value,
                          }))
                        }
                      />

                      {editingSlotId && (
                        <p className="text-xs text-gray-400 mt-1">
                          Las unidades consumidas se conservarán al cambiar el stock inicial.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Orden de presentación
                  </label>

                  <input
                    className={inputCls}
                    type="number"
                    min="1"
                    step="1"
                    value={slotForm.order_num}
                    onChange={(e) =>
                      setSlotForm((f) => ({
                        ...f,
                        order_num: e.target.value,
                      }))
                    }
                  />
                </div>

                {editingSlotId && (
                  <label className="flex items-center gap-2 text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={slotForm.is_available}
                      onChange={(e) =>
                        setSlotForm((f) => ({
                          ...f,
                          is_available: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-orange-500"
                    />
                    Plato disponible para pedidos
                  </label>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveSlot}
                    disabled={addingSlot || menuProducts.length === 0}
                    className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition disabled:opacity-60"
                  >
                    {editingSlotId ? (
                      <Pencil size={14} />
                    ) : (
                      <Plus size={14} />
                    )}

                    {addingSlot
                      ? "Guardando..."
                      : editingSlotId
                        ? "Guardar cambios"
                        : "Agregar plato"}
                  </button>

                  {editingSlotId && (
                    <button
                      onClick={resetSlotForm}
                      disabled={addingSlot}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ENTRADAS */}
          {tab === "entries" && (
            <>
              {(menu.entries ?? []).length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  Sin entradas agregadas
                </p>
              ) : (
                menu.entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {entry.product_name}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Orden: {entry.order_num}
                      </p>

                      <span
                        className={`inline-block mt-1 text-xs font-medium ${
                          entry.is_active
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {entry.is_active ? "Activa" : "Inactiva"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleEditEntry(entry)}
                      className="text-blue-400 hover:text-blue-600 transition"
                      title="Editar entrada"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      onClick={() => onRemoveEntry(entry.id)}
                      className="text-red-400 hover:text-red-600 transition"
                      title="Eliminar entrada"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}

              {/* FORMULARIO DE ENTRADAS */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase">
                  {editingEntryId ? "Editar entrada" : "Agregar entrada"}
                </p>

                {entryError && (
                  <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
                    {entryError}
                  </p>
                )}

                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Producto
                  </label>

                  <select
                    className={inputCls}
                    value={entryForm.product_id}
                    disabled={!!editingEntryId}
                    onChange={(e) =>
                      setEntryForm((f) => ({
                        ...f,
                        product_id: e.target.value,
                      }))
                    }
                  >
                    <option value="">
                      Selecciona entrada
                    </option>

                    {entryProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  {entryProducts.length === 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      No hay productos en categorías configuradas como entradas.
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Orden de presentación
                  </label>

                  <input
                    className={inputCls}
                    type="number"
                    min="1"
                    step="1"
                    value={entryForm.order_num}
                    onChange={(e) =>
                      setEntryForm((f) => ({
                        ...f,
                        order_num: e.target.value,
                      }))
                    }
                  />
                </div>

                {editingEntryId && (
                  <label className="flex items-center gap-2 text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={entryForm.is_active}
                      onChange={(e) =>
                        setEntryForm((f) => ({
                          ...f,
                          is_active: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-orange-500"
                    />
                    Entrada activa para pedidos
                  </label>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveEntry}
                    disabled={
                      addingEntry ||
                      (!editingEntryId && entryProducts.length === 0)
                    }
                    className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition disabled:opacity-60"
                  >
                    {editingEntryId ? (
                      <Pencil size={14} />
                    ) : (
                      <Plus size={14} />
                    )}

                    {addingEntry
                      ? "Guardando..."
                      : editingEntryId
                        ? "Guardar cambios"
                        : "Agregar entrada"}
                  </button>

                  {editingEntryId && (
                    <button
                      onClick={resetEntryForm}
                      disabled={addingEntry}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
