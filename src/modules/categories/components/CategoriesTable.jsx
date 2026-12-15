
import { useState } from "react";
import { Pencil, Plus, Tag, Power } from "lucide-react";

import CategoryModal from "./CategoryModal";
import { useCrudPopup } from "../../../shared/hooks/useCrudPopup";

const TYPE_LABELS = {
  simple: "Simple",
  variants: "Variantes",
  composite: "Compuesto",
};

const ROLE_LABELS = {
  PRODUCT: "Producto",
  ADD_ON: "Adicional",
};

const MENU_ROLE_LABELS = {
  NONE: "No participa",
  MAIN: "Plato de fondo",
  ENTRY: "Entrada",
};

export default function CategoriesTable({
  categories,
  productTypes = [],
  total = categories.length,
  loading,
  onCreate,
  onUpdate,
  onChangeStatus,
}) {
  const { confirm } = useCrudPopup();

  const [modal, setModal] = useState({
    open: false,
    category: null,
  });

  const openCreate = () =>
    setModal({ open: true, category: null });

  const openEdit = (category) =>
    setModal({ open: true, category });

  const closeModal = () =>
    setModal({ open: false, category: null });

  const handleSave = async (data) => {
    if (modal.category) {
      await onUpdate(modal.category.id, data);
    } else {
      await onCreate(data);
    }

    closeModal();
  };

  const handleChangeStatus = async (category) => {
    const nextStatus = !category.is_active;

    const message = nextStatus
      ? `¿Activar la categoría "${category.name}"?`
      : `¿Desactivar la categoría "${category.name}"?`;

    if (await confirm(message)) {
      await onChangeStatus(category.id, nextStatus);
    }
  };

  const getTypeName = (category) => {
    const type = productTypes.find(
      (item) =>
        item.id === (category.type_id || category.product_type?.id)
    );

    return (
      category.product_type?.name ||
      type?.name ||
      TYPE_LABELS[category.product_type?.code] ||
      TYPE_LABELS[type?.code] ||
      "—"
    );
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Categorías
          </h2>

          <p className="text-gray-400 mt-1 text-sm">
            {total} categorías registradas
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
        >
          <Plus size={16} />
          Nueva categoría
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Categoría
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Tipo
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Rol
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Uso en menú
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Adicionales
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                  Estado
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    Cargando...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    Sin categorías registradas
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
                          <Tag size={16} className="text-orange-500" />
                        </div>

                        <span className="font-medium text-gray-800">
                          {cat.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {getTypeName(cat)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium">
                        {ROLE_LABELS[cat.role_code] || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-lg bg-orange-50 text-orange-600 text-xs font-medium">
                        {MENU_ROLE_LABELS[cat.menu_role] || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {cat.allow_addons ? (
                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-purple-50 text-purple-600 text-xs font-medium">
                          Permitidos
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium">
                          No permitidos
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {cat.is_active ? (
                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-green-50 text-green-700 text-xs font-medium">
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-medium">
                          Inactiva
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(cat)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-medium transition"
                        >
                          <Pencil size={13} />
                          Editar
                        </button>

                        <button
                          onClick={() => handleChangeStatus(cat)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            cat.is_active
                              ? "bg-red-50 hover:bg-red-100 text-red-600"
                              : "bg-green-50 hover:bg-green-100 text-green-700"
                          }`}
                        >
                          <Power size={13} />
                          {cat.is_active ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal.open && (
        <CategoryModal
          category={modal.category}
          productTypes={productTypes}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
