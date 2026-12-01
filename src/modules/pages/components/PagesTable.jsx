import { useState } from "react";
import { FileText, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useCrudPopup } from "../../../shared/hooks/useCrudPopup";
import PageModal from "./PageModal";

export default function PagesTable({
  pages,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onRefresh,
}) {
  const { confirm } = useCrudPopup();
  const [modal, setModal] = useState({ open: false, page: null });

  const closeModal = () => setModal({ open: false, page: null });

  const handleSave = async (data) => {
    if (modal.page) await onUpdate(modal.page.id, data);
    else await onCreate(data);
    closeModal();
  };

  const handleDelete = async (page) => {
    const accepted = await confirm(
      `¿Eliminar la página "${page.name ?? page.label}"?`
    );
    if (accepted) await onDelete(page.id);
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Páginas</h2>
          <p className="mt-1 text-sm text-gray-400">
            {pages.length} páginas registradas
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} /> Actualizar
          </button>
          <button
            type="button"
            onClick={() => setModal({ open: true, page: null })}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600"
          >
            <Plus size={16} /> Nueva página
          </button>
        </div>
      </div>

      {error && (
        <p
          className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[850px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Página
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Ruta
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Ámbito
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Estado
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-400">
                  Cargando páginas...
                </td>
              </tr>
            ) : pages.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-400">
                  No hay páginas registradas.
                </td>
              </tr>
            ) : (
              pages.map((page) => (
                <tr
                  key={page.id}
                  className="border-b border-gray-50 transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50">
                        <FileText size={16} className="text-orange-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {page.name ?? page.label}
                        </p>
                        <p className="text-xs text-gray-400">
                          {page.code} · {page.icon}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span>{page.path}</span>
                    <span className="block text-xs text-gray-400">
                      {page.component_key}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm capitalize text-gray-600">
                    {page.scope === "platform" ? "Plataforma" : "Sucursal"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ${
                        page.is_active === false
                          ? "bg-gray-100 text-gray-500"
                          : "bg-green-50 text-green-600"
                      }`}
                    >
                      {page.is_active === false ? "Inactiva" : "Activa"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setModal({ open: true, page })}
                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-600 transition hover:bg-orange-100"
                      >
                        <Pencil size={13} /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(page)}
                        className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-100"
                      >
                        <Trash2 size={13} /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <PageModal
          page={modal.page}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
