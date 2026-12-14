
import { useState, useEffect } from "react";
import { X, Package } from "lucide-react";

const EMPTY = {
  name: "",
  sale_price: "",
  cost_price: "",
  category_id: "",
  image_url: "",
};

export default function ProductModal({
  product,
  categories = [],
  productTypes = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // INICIALIZAR FORMULARIO

  useEffect(() => {
    setError("");

    if (!product) {
      setForm({ ...EMPTY });
      return;
    }

    setForm({
      name: product.name ?? "",
      sale_price: product.sale_price ?? "",
      cost_price: product.cost_price ?? "",
      category_id: product.category_id ?? product.category?.id ?? "",
      image_url: product.image_url ?? "",
    });
  }, [product]);

  // CATEGORÍA Y TIPO HEREDADO

  const selectedCategory = categories.find(
    (category) => category.id === form.category_id
  );

  const selectedType =
    selectedCategory?.product_type ||
    productTypes.find(
      (type) => type.id === selectedCategory?.type_id
    );

  const typeCode = selectedType?.code;

  const isVariantProduct = typeCode === "variants";

  // ACTUALIZAR CAMPOS

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    const category = categories.find(
      (item) => item.id === categoryId
    );

    const type =
      category?.product_type ||
      productTypes.find(
        (item) => item.id === category?.type_id
      );

    setForm((current) => ({
      ...current,
      category_id: categoryId,
      sale_price:
        type?.code === "variants"
          ? ""
          : current.sale_price,
    }));
  };

  // GUARDAR PRODUCTO

  const handleSave = async () => {
    setError("");

    if (!form.name.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    if (!form.category_id) {
      setError("Selecciona una categoría.");
      return;
    }

    if (!selectedCategory) {
      setError("La categoría seleccionada no es válida.");
      return;
    }

    if (!selectedType) {
      setError("No se pudo determinar el tipo de producto de la categoría.");
      return;
    }

    const requiresPrice = typeCode !== "variants";

    if (
      requiresPrice &&
      (
        form.sale_price === "" ||
        !Number.isFinite(Number(form.sale_price)) ||
        Number(form.sale_price) < 0
      )
    ) {
      setError("Ingresa un precio de venta válido.");
      return;
    }

    if (
      form.cost_price !== "" &&
      (
        !Number.isFinite(Number(form.cost_price)) ||
        Number(form.cost_price) < 0
      )
    ) {
      setError("Ingresa un precio de costo válido.");
      return;
    }

    const productData = {
      name: form.name.trim(),

      category_id: form.category_id,

      sale_price: requiresPrice
        ? Number(form.sale_price)
        : null,

      cost_price: form.cost_price !== ""
        ? Number(form.cost_price)
        : null,

      image_url: form.image_url.trim() || null,
    };

    setSaving(true);

    try {
      await onSave(productData);
    } catch (error) {
      const detail = error.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg || item).join(", ")
          : detail || error.message || "No se pudo guardar el producto."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              {product ? "Editar producto" : "Nuevo producto"}
            </h3>

            {product && (
              <p className="text-xs text-gray-400 mt-1">
                {product.name}
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600"
            title="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORMULARIO */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-xs bg-red-50 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          {/* NOMBRE */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
              Nombre
            </label>

            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Ingrese nombre del producto"
              maxLength={150}
            />
          </div>

          {/* CATEGORÍA */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
              Categoría
            </label>

            <select
              className={inputCls}
              value={form.category_id}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="">
                Selecciona categoría
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                  disabled={!category.is_active && category.id !== form.category_id}
                >
                  {category.name}
                  {!category.is_active ? " (Inactiva)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* TIPO HEREDADO DE CATEGORÍA */}
          {selectedCategory && (
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase">
                Tipo de producto
              </p>

              <p className="text-sm font-medium text-gray-700 mt-1">
                {selectedType?.name || "Tipo no identificado"}
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Este tipo se obtiene automáticamente de la categoría.
              </p>
            </div>
          )}

          {/* PRECIO SEGÚN TIPO */}
          {isVariantProduct ? (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <div className="flex gap-2 items-center text-blue-700">
                <Package size={18} />

                <span className="text-sm font-semibold">
                  Producto con variantes
                </span>
              </div>

              <p className="text-xs text-blue-600 mt-2">
                El precio y el stock se configurarán individualmente para cada presentación.
              </p>
            </div>
          ) : selectedCategory && selectedType ? (
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
                Precio de venta (S/)
              </label>

              <input
                className={inputCls}
                type="number"
                min="0"
                step="0.10"
                value={form.sale_price}
                onChange={(e) => set("sale_price", e.target.value)}
                placeholder="0.00"
              />
            </div>
          ) : null}

          {/* PRECIO DE COSTO */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
              Precio de costo (S/)
            </label>

            <input
              className={inputCls}
              type="number"
              min="0"
              step="0.10"
              value={form.cost_price}
              onChange={(e) => set("cost_price", e.target.value)}
              placeholder="Opcional"
            />
          </div>

          {/* IMAGEN */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
              Imagen URL
            </label>

            <input
              className={inputCls}
              value={form.image_url}
              onChange={(e) => set("image_url", e.target.value)}
              placeholder="https://..."
            />
          </div>

        </div>

        {/* FOOTER */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 shrink-0">

          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-60"
          >
            Cancelar
          </button>

          <button
            onClick={handleSave}
            disabled={saving || !categories.length}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>

        </div>
      </div>
    </div>
  );
}
