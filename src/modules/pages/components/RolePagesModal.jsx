import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getRolePageOptions } from "../services/pageService";
import { getPageErrorMessage } from "../utils/getPageErrorMessage";

const getPageKey = (page) =>
  String(page.code ?? page.page_code ?? page.path ?? page.id);

const getPageId = (page) => page.id ?? page.page_id;

const validatePageIds = (pages) => {
  const ids = pages.map(getPageId);

  if (ids.some((id) => id === undefined || id === null)) {
    throw new Error(
      "El servidor no devolvió el identificador de todas las páginas."
    );
  }

  if (new Set(ids.map(String)).size !== ids.length) {
    throw new Error(
      "El servidor devolvió identificadores duplicados para las páginas."
    );
  }
};

export default function RolePagesModal({ role, onSave, onClose }) {
  const [pages, setPages] = useState([]);
  const [selectedPageKeys, setSelectedPageKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getRolePageOptions(role.code)
      .then((options) => {
        if (!active) return;
        const rolePages = options.filter((page) => page.scope === role.scope);
        validatePageIds(rolePages);
        setPages(rolePages);
        setSelectedPageKeys(
          rolePages
            .filter((page) => page.assigned)
            .map(getPageKey)
        );
      })
      .catch((loadError) => {
        if (active) {
          setError(
            getPageErrorMessage(
              loadError,
              "Ocurrió un error al cargar las páginas del rol."
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [role.code, role.scope]);

  const togglePage = (pageKey) => {
    setSelectedPageKeys((current) =>
      current.includes(pageKey)
        ? current.filter((value) => value !== pageKey)
        : [...current, pageKey]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const selectedPages = pages.filter((page) =>
        selectedPageKeys.includes(getPageKey(page))
      );
      const pageIds = selectedPages.map(getPageId);

      await onSave(pageIds);
    } catch (saveError) {
      setError(
        getPageErrorMessage(
          saveError,
          "Ocurrió un error al guardar las asignaciones."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Asignar páginas
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              {role.name} · {role.scope === "platform" ? "Plataforma" : "Sucursal"}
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
          <div className="max-h-[60vh] overflow-y-auto px-6 py-3">
            {error && (
              <p
                className="mb-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                role="alert"
              >
                {error}
              </p>
            )}
            {loading ? (
              <p className="py-8 text-center text-sm text-gray-400">
                Cargando páginas...
              </p>
            ) : pages.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">
                No hay páginas disponibles para este rol.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {pages.map((page) => (
                  <label
                    key={getPageKey(page)}
                    className={`flex items-start gap-3 py-4 ${
                      page.is_active === false
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPageKeys.includes(getPageKey(page))}
                      onChange={() => togglePage(getPageKey(page))}
                      disabled={saving || page.is_active === false}
                      className="mt-1"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-gray-800">
                        {page.name ?? page.label}
                        {page.is_active === false && (
                          <span className="ml-2 text-xs font-normal text-gray-400">
                            Inactiva
                          </span>
                        )}
                      </span>
                      <span className="block break-all text-xs text-gray-500">
                        {page.path} · {page.code}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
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
              disabled={loading || saving || pages.length === 0}
              className="flex-1 rounded-xl bg-orange-500 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar asignación"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
