
import { useState, useEffect } from "react";
import {
  X,
  Plus,
  Trash2,
  Pencil,
  Package,
} from "lucide-react";

import { useCrudPopup } from "../../../shared/hooks/useCrudPopup";

const EMPTY_VARIANT = {
  name: "",
  price: "",
  orden_num: 1,
  has_stock: false,
  stock: "",
  is_available: true,
};

export default function VariantsModal({
  product,
  loadVariants,
  onAddVariant,
  onEditVariant,
  onRemoveVariant,
  onClose,
}) {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(EMPTY_VARIANT);
  const [editingVariantId, setEditingVariantId] = useState(null);

  const { confirm } = useCrudPopup();

  // -----------------------------------------
  // CARGAR VARIANTES
  // -----------------------------------------

  useEffect(() => {
    let active = true;

    const fetchVariants = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await loadVariants(product.id);

        if (active) {
          setVariants(result ?? []);
        }
      } catch (error) {
        console.error("Error al cargar variantes:", error);

        if (active) {
          setError(
            error.response?.data?.detail ||
            "No se pudieron cargar las variantes"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchVariants();

    return () => {
      active = false;
    };
  }, [product.id, loadVariants]);

  // -----------------------------------------
  // MANEJO DEL FORMULARIO
  // -----------------------------------------

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      ...EMPTY_VARIANT,
      orden_num: variants.length + 1,
    });

    setEditingVariantId(null);
    setError("");
  };

  const handleEdit = (variant) => {
    setEditingVariantId(variant.id);

    setForm({
      name: variant.name ?? "",
      price: variant.price ?? "",
      orden_num: variant.orden_num ?? 1,
      has_stock: variant.has_stock ?? false,
      stock: variant.stock ?? "",
      is_available: variant.is_available ?? true,
    });

    setError("");
  };

  // -----------------------------------------
  // GUARDAR VARIANTE
  // -----------------------------------------

  const handleSave = async () => {
    setError("");

    if (!form.name.trim()) {
      setError("El nombre de la variante es obligatorio");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setError("Ingresa un precio válido");
      return;
    }

    if (
      form.orden_num === "" ||
      !Number.isInteger(Number(form.orden_num)) ||
      Number(form.orden_num) < 1
    ) {
      setError("El orden debe ser un número entero mayor o igual a 1");
      return;
    }

    if (
      form.has_stock &&
      form.stock !== "" &&
      (
        !Number.isInteger(Number(form.stock)) ||
        Number(form.stock) < 0
      )
    ) {
      setError("El stock debe ser un número entero no negativo");
      return;
    }

    const data = {
      name: form.name.trim(),
      price: Number(form.price),
      orden_num: Number(form.orden_num),
      has_stock: form.has_stock,
      is_available: form.is_available,
      stock: form.has_stock
        ? Number(form.stock || 0)
        : null,
    };

    setSaving(true);

    try {
      let result;

      if (editingVariantId) {
        result = await onEditVariant(
          product.id,
          editingVariantId,
          data
        );
      } else {
        result = await onAddVariant(product.id, data);
      }

      setVariants(result ?? []);
      resetForm();

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "No se pudo guardar la variante"
      );
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------------------
  // ELIMINAR VARIANTE
  // -----------------------------------------

  const handleRemove = async (variantId) => {
    try {
      const accepted = await confirm(
        "¿Estás seguro de eliminar esta variante?"
      );

      if (!accepted) return;

      const updated = await onRemoveVariant(
        product.id,
        variantId
      );

      setVariants(updated ?? []);

      if (editingVariantId === variantId) {
        resetForm();
      }

    } catch (error) {
      console.error("Error al eliminar variante:", error);

      setError(
        error.response?.data?.detail ||
        "No se pudo eliminar la variante"
      );
    }
  };

  const inputCls =
    "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400";

  // -----------------------------------------
  // RENDER
  // -----------------------------------------

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Variantes del producto
            </h3>

            <p className="text-xs text-gray-400 mt-1">
              {product.name}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-xs bg-red-50 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          {/* LISTADO DE VARIANTES */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-700">
                Presentaciones registradas
              </h4>

              <span className="text-xs text-gray-400">
                {variants.length} variantes
              </span>
            </div>

            {loading ? (
              <p className="text-center py-6 text-sm text-gray-400">
                Cargando variantes...
              </p>
            ) : variants.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <Package
                  size={28}
                  className="mx-auto text-gray-300 mb-2"
                />

                <p className="text-sm text-gray-500">
                  Este producto todavía no tiene presentaciones.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700">
                        {variant.name}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {variant.has_stock
                          ? `Stock: ${variant.stock}`
                          : "Sin control de stock"}

                        {" · "}

                        {variant.is_available
                          ? "Disponible"
                          : "No disponible"}
                      </p>
                    </div>

                    <span className="text-sm text-orange-600 font-semibold whitespace-nowrap">
                      S/ {Number(variant.price).toFixed(2)}
                    </span>

                    <button
                      onClick={() => handleEdit(variant)}
                      disabled={saving}
                      className="text-orange-500 hover:text-orange-700 disabled:opacity-40"
                      title="Editar"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      onClick={() => handleRemove(variant.id)}
                      disabled={saving}
                      className="text-red-400 hover:text-red-600 disabled:opacity-40"
                      title="Eliminar"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* FORMULARIO */}
          <div className="border-t border-gray-100 pt-5 space-y-3">

            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-700">
                {editingVariantId
                  ? "Editar presentación"
                  : "Agregar presentación"}
              </h4>

              {editingVariantId && (
                <button
                  onClick={resetForm}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            {/* NOMBRE */}
            <div>
              <label className="text-xs text-gray-500 mb-1 block">
                Nombre de la presentación
              </label>

              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ej: Personal 300 ml"
              />
            </div>

            {/* PRECIO Y ORDEN */}
            <div className="grid grid-cols-2 gap-3">

              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Precio (S/)
                </label>

                <input
                  className={inputCls}
                  type="number"
                  min="0"
                  step="0.10"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Orden
                </label>

                <input
                  className={inputCls}
                  type="number"
                  min="1"
                  step="1"
                  value={form.orden_num}
                  onChange={(e) => set("orden_num", e.target.value)}
                />
              </div>

            </div>

            {/* CONTROL DE STOCK */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={form.has_stock}
                  onChange={(e) => {
                    const enabled = e.target.checked;

                    setForm((current) => ({
                      ...current,
                      has_stock: enabled,
                      stock: enabled
                        ? (current.stock === "" ? "0" : current.stock)
                        : "",
                    }));
                  }}
                  className="rounded text-orange-500 focus:ring-orange-400"
                />

                Controlar stock de esta presentación
              </label>

              {form.has_stock && (
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    Cantidad disponible
                  </label>

                  <input
                    className={inputCls}
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => set("stock", e.target.value)}
                    placeholder="0"
                  />
                </div>
              )}
            </div>

            {/* DISPONIBILIDAD */}
            <div className="border border-gray-100 rounded-xl p-3">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Disponible para la venta
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {form.is_available
                      ? "Esta presentación puede venderse."
                      : "Esta presentación no estará disponible para vender."}
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={form.is_available}
                  onChange={(e) =>
                    set("is_available", e.target.checked)
                  }
                  className="w-5 h-5 accent-orange-500 cursor-pointer"
                />
              </label>
            </div>

            {/* GUARDAR */}
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-60"
            >
              {editingVariantId ? (
                <Pencil size={15} />
              ) : (
                <Plus size={15} />
              )}

              {saving
                ? "Guardando..."
                : editingVariantId
                  ? "Guardar cambios"
                  : "Agregar presentación"}
            </button>

          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-gray-100 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
}
