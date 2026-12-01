import { useState } from "react";
import { X } from "lucide-react";
import {
  PAGE_COMPONENT_OPTIONS,
  PAGE_ICON_OPTIONS,
} from "../config/pageComponents";
import { getPageErrorMessage } from "../utils/getPageErrorMessage";

const EMPTY_FORM = {
  code: "",
  name: "",
  path: "",
  icon: "newspaper",
  component_key: "branch_dashboard",
  scope: "branch",
  sort_order: 0,
  is_active: true,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400";
const labelClass =
  "mb-1 block text-xs font-semibold uppercase text-gray-500";

export default function PageModal({ page, onSave, onClose }) {
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    ...(page
      ? {
          code: page.code ?? "",
          name: page.name ?? page.label ?? "",
          path: page.path ?? "",
          icon: page.icon ?? EMPTY_FORM.icon,
          component_key: page.component_key ?? EMPTY_FORM.component_key,
          scope: page.scope ?? EMPTY_FORM.scope,
          sort_order: Number(page.sort_order ?? 0),
          is_active: page.is_active !== false,
        }
      : {}),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : name === "sort_order"
            ? Number(value)
            : value,
    }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.code.trim()) {
      setError("El nombre y el código son obligatorios.");
      return;
    }

    if (!form.path.startsWith("/")) {
      setError("La ruta debe comenzar con /.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        ...form,
        code: form.code.trim(),
        name: form.name.trim(),
        path: form.path.trim(),
      });
    } catch (saveError) {
      setError(
        getPageErrorMessage(
          saveError,
          "Ocurrió un error al guardar la página."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              {page ? "Editar página" : "Nueva página"}
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Configura la ruta, el icono y la vista que se mostrará.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
            <label>
              <span className={labelClass}>Código *</span>
              <input
                name="code"
                value={form.code}
                onChange={updateField}
                required
                maxLength={80}
                pattern="[a-zA-Z0-9_-]+"
                title="Usa letras, números, guion o guion bajo."
                className={inputClass}
                placeholder="orders"
                autoFocus
                disabled={saving}
              />
            </label>

            <label>
              <span className={labelClass}>Nombre *</span>
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                maxLength={120}
                className={inputClass}
                placeholder="Órdenes"
                disabled={saving}
              />
            </label>

            <label>
              <span className={labelClass}>Ruta *</span>
              <input
                name="path"
                value={form.path}
                onChange={updateField}
                required
                pattern="/.*"
                className={inputClass}
                placeholder="/orders"
                disabled={saving}
              />
            </label>

            <label>
              <span className={labelClass}>Componente *</span>
              <select
                name="component_key"
                value={form.component_key}
                onChange={updateField}
                className={`${inputClass} bg-white`}
                disabled={saving}
              >
                {PAGE_COMPONENT_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label>
              <span className={labelClass}>Ámbito *</span>
              <select
                name="scope"
                value={form.scope}
                onChange={updateField}
                className={`${inputClass} bg-white`}
                disabled={saving}
              >
                <option value="branch">Sucursal</option>
                <option value="platform">Plataforma</option>
              </select>
            </label>

            <label>
              <span className={labelClass}>Icono *</span>
              <select
                name="icon"
                value={form.icon}
                onChange={updateField}
                className={`${inputClass} bg-white`}
                disabled={saving}
              >
                {PAGE_ICON_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label>
              <span className={labelClass}>Orden</span>
              <input
                name="sort_order"
                type="number"
                value={form.sort_order}
                onChange={updateField}
                min="0"
                className={inputClass}
                disabled={saving}
              />
            </label>

            <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium text-gray-700">
              <input
                name="is_active"
                type="checkbox"
                checked={form.is_active}
                onChange={updateField}
                disabled={saving}
              />
              Página activa
            </label>

            {error && (
              <p
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 sm:col-span-2"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-orange-500 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Guardando..." : page ? "Guardar cambios" : "Crear página"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
