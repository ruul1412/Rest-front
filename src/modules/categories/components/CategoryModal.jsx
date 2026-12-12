
import { useState } from "react";
import { X } from "lucide-react";

export default function CategoryModal({ category, onSave, onClose }) {
  const [name, setName] = useState(category?.name ?? "");
  const [allowAddons, setAllowAddons] = useState(
    category?.allow_addons ?? true
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("El nombre es requerido");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        name: name.trim(),
        allow_addons: allowAddons,
      });
    } catch (e) {
      console.error("Error al guardar categoría:", e);
      setError(
        e.response?.data?.detail || "Error al guardar la categoría."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-800">
            {category ? "Editar categoría" : "Nueva categoría"}
          </h3>

          <button
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
            Nombre
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            maxLength={100}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="Ej: Bebidas"
          />
        </div>

        <div className="mt-5 border border-gray-200 rounded-xl p-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Permitir adicionales
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Los productos de esta categoría podrán recibir extras.
              </p>
            </div>

            <input
              type="checkbox"
              checked={allowAddons}
              onChange={(e) => setAllowAddons(e.target.checked)}
              className="h-5 w-5 accent-orange-500"
            />
          </label>
        </div>

        {error && (
          <p className="text-red-500 text-xs mt-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>

          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
