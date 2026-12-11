
import { useState, useMemo, useCallback } from "react";

import { useOrders } from "../hooks/useOrders";
import { useAuth } from "../../auth/hook/useAuth";

import TableGrid from "../components/TableGrid";
import GroupCard from "../components/GroupCard";
import GroupModal from "../components/GroupModal";
import OrderModal from "../components/OrderModal";

import { useCrudPopup } from "../../../shared/hooks/useCrudPopup";

// ── Vistas disponibles ──────────────────────────────
const VIEWS = [
  { value: "tables", label: "Mesas" },
  { value: "abierto", label: "Abiertas" },
  { value: "cerrado", label: "Cerradas" },
];

const PAGE_SIZES = [10, 20, 50, 100];

export default function OrdersPage() {
  const { confirm } = useCrudPopup();
  const { user } = useAuth();

  const {
    groups,
    tables,
    menu,
    products,
    categories,
    loading,
    openGroup,
    close,
    cancel,
    addOrder,
    changeStatus,
    getGroupByTable,
  } = useOrders();

  // ── Estado de la página ───────────────────────────
  const [view, setView] = useState("tables");
  const [groupModal, setGroupModal] = useState(false);
  const [posTarget, setPosTarget] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ── Permisos por rol ──────────────────────────────
  const roleCode = user?.role_code;

  const canCreate = ["admin", "mesero", "cajero", "bartender"].includes(roleCode);
  const canCook = ["admin", "cocina", "bartender"].includes(roleCode);
  const canClose = ["admin", "cajero"].includes(roleCode);
  const canDeliver = ["admin", "mesero"].includes(roleCode);

  // ── Datos derivados ───────────────────────────────
  const openCount = useMemo(
    () => groups.filter((group) => group.status === "abierto").length,
    [groups]
  );

  const filteredGroups = useMemo(
    () =>
      view === "tables"
        ? []
        : groups.filter((group) => group.status === view),
    [groups, view]
  );

  const total = view === "tables" ? tables.length : filteredGroups.length;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;

  const pagedTables = useMemo(
    () => tables.slice(start, start + pageSize),
    [tables, start, pageSize]
  );

  const pagedGroups = useMemo(
    () => filteredGroups.slice(start, start + pageSize),
    [filteredGroups, start, pageSize]
  );

  // ── Navegación ────────────────────────────────────
  const handleViewChange = useCallback((nextView) => {
    setView(nextView);
    setPage(1);
  }, []);

  // ── Selección de mesa ─────────────────────────────
  const handleTableClick = useCallback((table, existingGroup) => {
    if (existingGroup) {
      setPosTarget(existingGroup);
    } else {
      setGroupModal({ table });
    }
  }, []);

  // ── Pedido para llevar ────────────────────────────
  const handleLlevarClick = useCallback(
    (table) => {
      if (table) {
        const existingGroup = getGroupByTable(table.id);

        if (existingGroup) {
          setPosTarget(existingGroup);
          return;
        }
      }

      setGroupModal({ table: table ?? null });
    },
    [getGroupByTable]
  );

  // ── Crear cuenta ──────────────────────────────────
  const handleOpenGroup = useCallback(
    async (data) => {
      const newGroup = await openGroup(data);

      setGroupModal(false);

      if (newGroup) {
        setPosTarget(newGroup);
      }
    },
    [openGroup]
  );

  // ── Agregar pedido ─────────────────────────────────
  const handleAddOrder = useCallback(
    async (groupId, data) => {
      await addOrder(groupId, data);
      setPosTarget(null);
    },
    [addOrder]
  );

  // ── Cerrar y anular cuentas ───────────────────────
  const handleClose = useCallback(
    async (id) => {
      if (await confirm("¿Cerrar esta cuenta?")) {
        await close(id);
      }
    },
    [confirm, close]
  );

  const handleCancel = useCallback(
    async (id) => {
      if (await confirm("¿Anular esta cuenta?")) {
        await cancel(id);
      }
    },
    [confirm, cancel]
  );

  // ── Paginación ────────────────────────────────────
  const handlePageSizeChange = useCallback((event) => {
    setPageSize(Number(event.target.value));
    setPage(1);
  }, []);

  const goToPreviousPage = useCallback(() => {
    setPage((current) => Math.max(1, current - 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((current) => Math.min(totalPages, current + 1));
  }, [totalPages]);

  return (
    <div className="px-4 md:px-6 py-5 space-y-4 max-w-7xl mx-auto">

      {/* HEADER */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          Órdenes
        </h2>

        <p className="text-sm text-gray-400">
          {openCount} cuenta{openCount !== 1 ? "s" : ""} abierta
          {openCount !== 1 ? "s" : ""}
        </p>
      </div>

      {/* TABS */}
      <div className="flex gap-2">
        {VIEWS.map((item) => (
          <button
            key={item.value}
            onClick={() => handleViewChange(item.value)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition ${
              view === item.value
                ? "bg-orange-500 text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* CONTENIDO */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">
          Cargando...
        </div>
      ) : view === "tables" ? (
        <TableGrid
          tables={pagedTables}
          getGroupByTable={getGroupByTable}
          onTableClick={handleTableClick}
          onLlevarClick={handleLlevarClick}
          canCreate={canCreate}
        />
      ) : filteredGroups.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          Sin cuentas {view === "abierto" ? "abiertas" : "cerradas"}
        </div>
      ) : (
        <div className="space-y-3">
          {pagedGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              canCreate={canCreate}
              canCook={canCook}
              canClose={canClose}
              canDeliver={canDeliver}
              userRoleCode={roleCode}
              onAddOrder={setPosTarget}
              onChangeStatus={changeStatus}
              onClose={handleClose}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}

      {/* PAGINACIÓN */}
      {total > 0 && (
        <div className="flex flex-col gap-3 bg-white rounded-2xl border border-gray-100 px-4 py-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">

          <p className="text-sm text-gray-500 whitespace-nowrap">
            Página {currentPage} de {totalPages} · {total}{" "}
            {view === "tables" ? "mesas" : "cuentas"}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2">

            <label className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-gray-500">
              <span>Mostrar</span>

              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="h-10 w-20 shrink-0 rounded-lg border border-gray-200 bg-white px-3 pr-7 text-sm text-gray-700 shadow-sm"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={goToPreviousPage}
              disabled={currentPage <= 1 || loading}
              className="px-3 py-2 rounded-xl text-sm font-medium border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Anterior
            </button>

            <button
              onClick={goToNextPage}
              disabled={currentPage >= totalPages || loading}
              className="px-3 py-2 rounded-xl text-sm font-medium border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Siguiente
            </button>

          </div>
        </div>
      )}

      {/* MODAL DE CUENTA */}
      {groupModal !== false && (
        <GroupModal
          table={groupModal.table}
          tables={tables}
          onSave={handleOpenGroup}
          onClose={() => setGroupModal(false)}
        />
      )}

      {/* MODAL POS */}
      {posTarget && (
        <OrderModal
          group={posTarget}
          menu={menu}
          products={products}
          categories={categories}
          onSave={handleAddOrder}
          onClose={() => setPosTarget(null)}
        />
      )}

    </div>
  );
}
