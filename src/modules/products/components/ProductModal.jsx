
import { useState, useEffect } from "react";
import { X, Package } from "lucide-react";

import { getProductRoles } from "../services/productService";

const EMPTY = {
  name: "",
  sale_price: "",
  cost_price: "",
  category_id: "",
  type_id: "",
  image_url: "",
  is_active: true,
  role_code: "",
};

const PRODUCT_ROLES = [
  {
    code: "MENU_MAIN",
    name: "Plato principal",
    description: "Producto que participa como segundo del menú diario.",
  },
  {
    code: "MENU_ENTRY",
    name: "Entrada",
    description: "Producto que se ofrece como entrada del menú.",
  },
  {
    code: "ADD_ON",
    name: "Adicional",
    description: "Producto que se ofrece como adicional.",
  },
];

export default function ProductModal({
  product,
  categories,
  productTypes,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [error, setError] = useState("");

  // TIPO DE PRODUCTO SELECCIONADO

  const selectedType = productTypes.find(
    (type) => type.id === form.type_id
  );

  const isVariantProduct = selectedType?.code === "variants";

  // INICIALIZAR FORMULARIO Y CARGAR ROL

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      setError("");

      if (!product) {
        setForm({ ...EMPTY });
        return;
      }

      setForm({
        name: product.name ?? "",
        sale_price: product.sale_price ?? "",
        cost_price: product.cost_price ?? "",
        category_id: product.category_id ?? "",
        type_id: product.type_id ?? "",
        image_url: product.image_url ?? "",
        is_active: product.is_active ?? true,
        role_code: "",
      });

      setLoadingRoles(true);

      try {
        const roles = await getProductRoles(product.id);

        if (active) {
          setForm((current) => ({
            ...current,
            role_code: roles?.[0]?.code ?? "",
          }));
        }
      } catch (error) {
        console.error("Error al cargar roles:", error);

        if (active) {
          setError(
            error.response?.data?.detail ||
            "No se pudo cargar la clasificación del producto"
          );
        }
      } finally {
        if (active) {
          setLoadingRoles(false);
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [product]);

  // ACTUALIZAR CAMPOS

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  // GUARDAR PRODUCTO

  const handleSave = async () => {
    setError("");

    if (
      !form.name.trim() ||
      !form.category_id ||
      !form.type_id
    ) {
      setError("Nombre, categoría y tipo son obligatorios");
      return;
    }

    if (!selectedType) {
      setError("Selecciona un tipo de producto válido");
      return;
    }

    const requiresPrice = selectedType.code !== "variants";

    if (
      requiresPrice &&
      (
        form.sale_price === "" ||
        !Number.isFinite(Number(form.sale_price)) ||
        Number(form.sale_price) < 0
      )
    ) {
      setError("Ingresa un precio de venta válido");
      return;
    }

    if (
      form.cost_price !== "" &&
      (
        !Number.isFinite(Number(form.cost_price)) ||
        Number(form.cost_price) < 0
      )
    ) {
      setError("Ingresa un precio de costo válido");
      return;
    }

    setSaving(true);

    try {
      const productData = {
        name: form.name.trim(),

        sale_price: requiresPrice
          ? Number(form.sale_price)
          : null,

        cost_price: form.cost_price !== ""
          ? Number(form.cost_price)
          : null,

        category_id: form.category_id,
        type_id: form.type_id,

        image_url: form.image_url.trim() || null,

        is_active: form.is_active,
      };

      // El segundo argumento es el único rol seleccionado.
      // El componente padre se encarga de sincronizarlo
      // después de crear o actualizar el producto.
      await onSave(productData, form.role_code || null);

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        error.message ||
        "No se pudo guardar el producto"
      );
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400";

  // RENDER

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
              onChange={(e) => set("category_id", e.target.value)}
            >
              <option value="">
                Selecciona categoría
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* TIPO DE PRODUCTO */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
              Tipo de producto
            </label>

            <select
              className={inputCls}
              value={form.type_id}
              onChange={(e) => set("type_id", e.target.value)}
            >
              <option value="">
                Selecciona tipo
              </option>

              {productTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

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
          ) : (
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
          )}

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

          {/* CLASIFICACIÓN DEL PRODUCTO */}
          <div className="border border-gray-100 rounded-xl p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase block">
                Clasificación del producto
              </label>

              <p className="text-xs text-gray-400 mt-1">
                Selecciona como máximo un rol para este producto.
              </p>
            </div>

            {loadingRoles ? (
              <p className="text-xs text-gray-400">
                Cargando clasificación...
              </p>
            ) : (
              <div className="space-y-3">

                {/* SIN ROL */}
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="product_role"
                    checked={form.role_code === ""}
                    onChange={() => set("role_code", "")}
                    className="mt-1 accent-orange-500"
                  />

                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Sin clasificación
                    </p>

                    <p className="text-xs text-gray-400">
                      Producto que no participa en los roles del menú diario.
                    </p>
                  </div>
                </label>

                {PRODUCT_ROLES.map((role) => (
                  <label
                    key={role.code}
                    className="flex items-start gap-3 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="product_role"
                      checked={form.role_code === role.code}
                      onChange={() => set("role_code", role.code)}
                      className="mt-1 accent-orange-500"
                    />

                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {role.name}
                      </p>

                      <p className="text-xs text-gray-400">
                        {role.description}
                      </p>

                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {role.code}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* ESTADO */}
          <div className="border border-gray-100 rounded-xl p-4">
            <label className="text-xs font-semibold text-gray-500 uppercase block mb-3">
              Estado del producto
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Producto activo
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  {form.is_active
                    ? "El producto está habilitado en el catálogo."
                    : "El producto está inactivo y no debería ofrecerse."}
                </p>
              </div>

              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set("is_active", e.target.checked)}
                className="w-5 h-5 accent-orange-500 cursor-pointer"
              />
            </label>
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
            disabled={saving || loadingRoles}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>

        </div>

      </div>
    </div>
  );
}
