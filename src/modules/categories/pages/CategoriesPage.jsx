
import CategoriesTable from "../components/CategoriesTable";
import { useCategories } from "../hooks/useCategories";

export default function CategoriesPage() {
  const {
    categories,
    productTypes,
    total,
    page,
    pageSize,
    loading,
    setPage,
    create,
    update,
    changeStatus,
  } = useCategories();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Categorías
        </h1>
        <p className="text-sm text-gray-500">
          Administra las categorías y sus configuraciones.
        </p>
      </div>

      <CategoriesTable
        categories={categories}
        productTypes={productTypes}
        total={total}
        loading={loading}
        onCreate={create}
        onUpdate={update}
        onChangeStatus={changeStatus}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">
            Página {page} de {totalPages}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Anterior
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
