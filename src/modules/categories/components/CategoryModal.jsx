
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const ROLE_OPTIONS = [
  { value: "PRODUCT", label: "Producto" },
  { value: "ADD_ON", label: "Adicional" },
];

const MENU_ROLE_OPTIONS = [
  { value: "NONE", label: "No participa en el menú" },
  { value: "MAIN", label: "Plato de fondo" },
  { value: "ENTRY", label: "Entrada" },
];

export default function CategoryModal({
  category,
  productTypes = [],
  onSave,
  onClose,
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [typeId, setTypeId] = useState(
    category?.type_id ?? category?.product_type?.id ?? ""
  );
  const [roleCode, setRoleCode] = useState(
    category?.role_code ?? "PRODUCT"
  );
  const [menuRole, setMenuRole] = useState(
    category?.menu_role ?? "NONE"
  );
  const [allowAddons, setAllowAddons] = useState(
    category?.allow_addons ?? true
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (roleCode === "ADD_ON") {
      setMenuRole("NONE");
      setAllowAddons(false);
    }
  }, [roleCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Ingresa el nombre de la categoría.");
      return;
    }

    if (!typeId) {
      setError("Selecciona un tipo de producto.");
      return;
    }

    try {
      setSaving(true);

      await onSave({
        name: name.trim(),
        type_id: typeId,
        role_code: roleCode,
        menu_role: roleCode === "ADD_ON" ? "NONE" : menuRole,
        allow_addons: roleCode === "ADD_ON" ? false : allowAddons,
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "No se pudo guardar la categoría."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              {category ? "Editar categoría" : "Nueva categoría"}
            </h2>
            <p className="text-sm text-gray-500">
              Configura el comportamiento de esta categoría.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nombre de categoría
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Bebidas, Entradas, Platos de fondo"
              maxLength={100}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Tipo de producto
            </label>
            <select
              value={typeId}
              onChange={(e) => setTypeId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="">Selecciona un tipo</option>
              {productTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Rol de la categoría
            </label>
            <select
              value={roleCode}
              onChange={(e) => setRoleCode(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Participación en menú diario
            </label>
            <select
              value={menuRole}
              disabled={roleCode === "ADD_ON"}
              onChange={(e) => setMenuRole(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
            >
              {MENU_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-3">
            <input
              type="checkbox"
              checked={allowAddons}
              disabled={roleCode === "ADD_ON"}
              onChange={(e) => setAllowAddons(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600"
            />
            <span>
              <span className="block text-sm font-medium text-gray-700">
                Permitir adicionales
              </span>
              <span className="block text-xs text-gray-500">
                Permite agregar productos adicionales a los productos de esta categoría.
              </span>
            </span>
          </label>

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {Array.isArray(error)
                ? error.map((item) => item.msg || item).join(", ")
                : error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving || productTypes.length === 0}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar categoría"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
