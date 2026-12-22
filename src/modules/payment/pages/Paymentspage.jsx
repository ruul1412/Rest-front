import { useMemo, useState } from "react";
import { CreditCard, ReceiptText, Wallet, X } from "lucide-react";
import DateRangeFilter from "../../admin/components/Daterangefilter";
import { getRangeForPreset } from "../../admin/utils/dateRanges";
import GroupCard, { calcTotal, minutesAgo, WAIT_WARN_MIN } from "../components/GroupCard";
import PaymentModal from "../components/PaymentModal";
import { usePayments } from "../hooks/usePayments";
import { usePaymentsReport } from "../hooks/usePaymentsReport";
import {
  getGroupOrderPdf,
  getPaymentByGroup,
  getPaymentReceiptPdf,
  printGroupOrder,
  printPaymentReceipt,
} from "../services/paymentService";

const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

const numberFormatter = new Intl.NumberFormat("es-PE", {
  maximumFractionDigits: 2,
});

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  return value;
}

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number) ? currencyFormatter.format(number) : "—";
}

function formatQuantity(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number) ? numberFormatter.format(number) : "—";
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function shortId(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).slice(0, 8).toUpperCase();
}

function formatTableName(tableId, tableNames) {
  const tableNumber = tableNames?.[tableId];
  return tableNumber === null || tableNumber === undefined || tableNumber === ""
    ? "—"
    : `Mesa #${tableNumber}`;
}

function errorMessage(error) {
  return error?.response?.data?.detail ??
    error?.response?.data?.message ??
    error?.message ??
    "No se pudo cargar el reporte de pagos.";
}

async function printErrorMessage(error) {
  let payload = error?.response?.data;

  if (payload instanceof Blob) {
    const text = await payload.text();
    try {
      payload = JSON.parse(text);
    } catch {
      if (text.trim()) return text;
    }
  }

  const message = payload?.detail ??
    payload?.message ??
    payload?.msg ??
    payload?.error ??
    payload?.errors ??
    payload?.data?.detail ??
    payload?.data?.message ??
    payload?.data?.error ??
    (typeof payload === "string" ? payload : undefined) ??
    error?.message;

  return typeof message === "string" && message.trim()
    ? message
    : error?.response?.status
      ? `Error HTTP ${error.response.status}.`
      : "Error inesperado.";
}

function showPrintNotice(type, message) {
  window.dispatchEvent(
    new CustomEvent("rest-front:crud-popup", { detail: { type, message } })
  );
}

function isUuid(value) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

function httpStatusLabel(error) {
  return error?.response?.status
    ? `HTTP ${error.response.status}`
    : "sin respuesta HTTP";
}

async function printAndDownload({ label, printPath, pdfPath, fileName, print, fetchPdf }) {
  let printResponse;
  let printError;

  try {
    printResponse = await print();
    if (printResponse?.success === false) {
      throw new Error(
        printResponse.message ??
          printResponse.detail ??
          `No se pudo imprimir el ${label}.`
      );
    }
  } catch (error) {
    printError = error;
  }

  let pdfError;
  try {
    const { blob: pdf, contentType } = await fetchPdf();

    if (!(pdf instanceof Blob) || pdf.size === 0) {
      throw new Error("La API devolvió un PDF vacío o inválido.");
    }

    if (contentType.toLowerCase().includes("json") || pdf.type.includes("json")) {
      throw new Error(await printErrorMessage({ response: { data: pdf } }));
    }

    if (!contentType.toLowerCase().startsWith("application/pdf")) {
      throw new Error(
        `La API devolvió Content-Type "${contentType || "desconocido"}"; se esperaba application/pdf.`
      );
    }

    const pdfUrl = URL.createObjectURL(pdf);
    const downloadLink = document.createElement("a");
    downloadLink.href = pdfUrl;
    downloadLink.download = fileName;
    downloadLink.style.display = "none";
    try {
      document.body.appendChild(downloadLink);
      downloadLink.click();
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60_000);
    } catch (error) {
      URL.revokeObjectURL(pdfUrl);
      throw error;
    } finally {
      downloadLink.remove();
    }
  } catch (error) {
    pdfError = error;
  }

  const printStatus = printError
    ? `Impresión: falló (POST ${printPath}; ${httpStatusLabel(printError)}; ${await printErrorMessage(printError)}).`
    : `Impresión: enviada correctamente (POST ${printPath}${printResponse?.message ? `; ${printResponse.message}` : ""}).`;
  const pdfStatus = pdfError
    ? `Descarga del PDF: falló (GET ${pdfPath}; ${httpStatusLabel(pdfError)}; ${await printErrorMessage(pdfError)}).`
    : `Descarga del PDF: iniciada correctamente (GET ${pdfPath}; Content-Type: application/pdf; ${fileName}).`;

  showPrintNotice(
    printError || pdfError ? "error" : "success",
    `${printStatus} ${pdfStatus}`
  );
}

function SummaryCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">{value}</p>
          {detail && <p className="mt-1 text-xs text-gray-400">{detail}</p>}
        </div>
        <span className="rounded-xl bg-orange-50 p-2 text-orange-500">
          <Icon size={20} />
        </span>
      </div>
    </div>
  );
}

function PaymentMethods({ methods = [] }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        Métodos de pago
      </p>
      {methods.length === 0 ? (
        <p className="mt-4 text-sm text-gray-400">Sin métodos de pago</p>
      ) : (
        <div className="mt-4 space-y-3">
          {methods.map((method, index) => (
            <div
              key={`${method.method ?? "method"}-${index}`}
              className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium capitalize text-gray-700">
                  {displayValue(method.method)}
                </p>
                <p className="text-xs text-gray-400">
                  {displayValue(method.count)} pago{method.count === 1 ? "" : "s"}
                </p>
              </div>
              <p className="text-sm font-bold text-gray-800">
                {formatCurrency(method.total)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ItemsTable({ items = [] }) {
  if (items.length === 0) {
    return <p className="py-4 text-sm text-gray-400">Esta orden no tiene productos.</p>;
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
              <th className="px-3 py-2 font-semibold">Producto o plato</th>
              <th className="px-3 py-2 font-semibold">Variante</th>
              <th className="px-3 py-2 font-semibold">Categoría</th>
              <th className="px-3 py-2 text-right font-semibold">Cantidad</th>
              <th className="px-3 py-2 text-right font-semibold">Precio unitario</th>
              <th className="px-3 py-2 text-right font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.item_id ?? index} className="border-b border-gray-100 text-sm text-gray-600 last:border-0">
                <td className="px-3 py-3 font-medium text-gray-700">
                  {displayValue(item.product_name)}
                </td>
                <td className="px-3 py-3">{displayValue(item.variant_name)}</td>
                <td className="px-3 py-3">{displayValue(item.category_name)}</td>
                <td className="px-3 py-3 text-right">{formatQuantity(item.quantity)}</td>
                <td className="px-3 py-3 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="px-3 py-3 text-right font-semibold text-gray-800">
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {items.map((item, index) => (
          <div key={item.item_id ?? index} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <p className="font-semibold text-gray-800">{displayValue(item.product_name)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <dt className="text-gray-400">Variante</dt>
                <dd className="mt-0.5 text-gray-700">{displayValue(item.variant_name)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Categoría</dt>
                <dd className="mt-0.5 text-gray-700">{displayValue(item.category_name)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Cantidad</dt>
                <dd className="mt-0.5 text-gray-700">{formatQuantity(item.quantity)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Precio unitario</dt>
                <dd className="mt-0.5 text-gray-700">{formatCurrency(item.unit_price)}</dd>
              </div>
            </dl>
            <p className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-bold text-gray-800">{formatCurrency(item.subtotal)}</span>
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

function OrderDetail({ order }) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Orden #{shortId(order.order_id)}
          </p>
          <p className="mt-1 text-sm font-semibold text-gray-800">
            {displayValue(order.type)}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            <span className="font-medium text-gray-400">Notas:</span>{" "}
            {displayValue(order.notes)}
          </p>
        </div>
        <div className="rounded-xl bg-orange-50 px-4 py-3 text-left sm:text-right">
          <p className="text-xs text-orange-500">Total de la orden</p>
          <p className="mt-0.5 text-lg font-bold text-orange-600">
            {formatCurrency(order.total)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <ItemsTable items={order.items} />
      </div>
    </article>
  );
}

function PaymentDetailModal({ payment, tableNames, onClose }) {
  const orders = payment.orders ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-detail-title"
        className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Detalle del pago #{shortId(payment.payment_id)}
            </p>
            <h2 id="payment-detail-title" className="mt-1 text-lg font-bold text-gray-800">
              Boleta de pedidos
            </h2>
            <p className="mt-1 text-sm text-gray-500">{formatDateTime(payment.pagado_at)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="flex flex-col gap-3 rounded-2xl bg-orange-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {displayValue(payment.customer_name)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {formatTableName(payment.table_id, tableNames)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-orange-500">Total pagado del pago</p>
              <p className="text-xl font-bold text-orange-600">{formatCurrency(payment.amount)}</p>
            </div>
          </div>

          {orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">
              No hay pedidos asociados.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {orders.map((order, index) => (
                <OrderDetail key={order.order_id ?? index} order={order} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const PAYMENT_FILTERS = [
  { value: "abierto", label: "Por cobrar" },
  { value: "cerrado", label: "Cerradas" },
  { value: "", label: "Todas" },
];

function PaymentLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
      <span className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" />
        Listo para cobrar
      </span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
        Espera larga (+{WAIT_WARN_MIN} min)
      </span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-400" />
        Llevar
      </span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-gray-300" />
        Mesa abierta
      </span>
    </div>
  );
}

function sortGroups(groups) {
  const score = (group) => {
    const active = (group.orders ?? []).filter((order) => order.status !== "cancelado");
    const allDelivered = active.length > 0 &&
      active.every((order) => order.status === "entregado");
    const mins = minutesAgo(group.created_at);
    const isLate = mins !== null && mins >= WAIT_WARN_MIN;

    if (allDelivered) return 0;
    if (isLate) return 1;
    return 2;
  };

  return [...groups].sort((a, b) => {
    const scoreDifference = score(a) - score(b);
    if (scoreDifference !== 0) return scoreDifference;
    if (a.table_number && b.table_number) return a.table_number - b.table_number;
    if (a.table_number) return -1;
    if (b.table_number) return 1;
    return new Date(a.created_at ?? 0) - new Date(b.created_at ?? 0);
  });
}

function PaymentCollectionSection() {
  const {
    groups,
    loading,
    fetchPayment,
    fetchGroupDetails,
    pay,
    reload,
  } = usePayments();
  const [filter, setFilter] = useState("abierto");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedTotal, setSelectedTotal] = useState(0);
  const [existingPayment, setExistingPayment] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [printingGroup, setPrintingGroup] = useState(null);

  const filtered = useMemo(() => {
    const base = filter ? groups.filter((group) => group.status === filter) : groups;
    return sortGroups(base);
  }, [groups, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedGroups = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPendiente = useMemo(
    () => groups
      .filter((group) => group.status === "abierto")
      .reduce((sum, group) => sum + calcTotal(group.orders), 0),
    [groups]
  );
  const cuentasAbiertas = groups.filter((group) => group.status === "abierto").length;

  const handleSelect = async (group, total) => {
    setSelectedTotal(total);
    setLoadingPayment(true);
    const [payment, details] = await Promise.all([
      fetchPayment(group.id),
      fetchGroupDetails(group.id, group.orders ?? []),
    ]);
    setSelectedGroup(details ? { ...group, ...details } : group);
    setExistingPayment(payment);
    setLoadingPayment(false);
  };

  const handlePay = async (groupId, splits) => {
    await pay(groupId, splits);
    setSelectedGroup(null);
    setSelectedTotal(0);
    setExistingPayment(null);
    reload();
  };

  const handlePrint = async (group, kind) => {
    const groupId = group?.id;
    if (!isUuid(groupId)) {
      showPrintNotice("error", "No se puede imprimir: el ID del grupo no es un UUID válido.");
      return;
    }

    setPrintingGroup(groupId);
    const isOrder = kind === "order";

    try {
      if (isOrder) {
        const printPath = `/payments/groups/${groupId}/print-order`;
        await printAndDownload({
          label: "detalle",
          printPath,
          pdfPath: `${printPath}/pdf`,
          fileName: `detalle-${groupId}.pdf`,
          print: () => printGroupOrder(groupId),
          fetchPdf: () => getGroupOrderPdf(groupId),
        });
        return;
      }

      let payment;
      try {
        payment = await getPaymentByGroup(groupId);
      } catch (error) {
        showPrintNotice(
          "error",
          `Boleta no disponible: ${await printErrorMessage(error)}`
        );
        return;
      }

      if (payment?.status !== "pagado") {
        showPrintNotice(
          "error",
          `Boleta no disponible: el pago debe estar confirmado${payment?.status ? ` (estado: ${payment.status})` : ""}.`
        );
        return;
      }

      const paymentId = payment.id;
      if (!isUuid(paymentId)) {
        showPrintNotice(
          "error",
          "Boleta no disponible: la API no devolvió un ID de pago UUID válido."
        );
        return;
      }

      const printPath = `/payments/${paymentId}/print-receipt`;
      await printAndDownload({
        label: "boleta",
        printPath,
        pdfPath: `${printPath}/pdf`,
        fileName: `boleta-${paymentId}.pdf`,
        print: () => printPaymentReceipt(paymentId),
        fetchPdf: () => getPaymentReceiptPdf(paymentId),
      });
    } finally {
      setPrintingGroup(null);
    }
  };

  const handleClose = () => {
    setSelectedGroup(null);
    setSelectedTotal(0);
    setExistingPayment(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Cobros</h2>
          <p className="mt-0.5 text-sm text-gray-400">
            {cuentasAbiertas} cuenta{cuentasAbiertas !== 1 ? "s" : ""} por cobrar
          </p>
        </div>
        <div className="text-right">
          <p className="flex items-center justify-end gap-1 text-xs text-gray-400">
            <Wallet size={11} /> Pendiente
          </p>
          <p className="text-xl font-bold text-orange-500">S/ {totalPendiente.toFixed(2)}</p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {PAYMENT_FILTERS.map((paymentFilter) => (
            <button
              key={paymentFilter.value}
              type="button"
              onClick={() => {
                setFilter(paymentFilter.value);
                setPage(1);
              }}
              className={`rounded-xl px-4 py-1.5 text-sm font-medium transition ${
                filter === paymentFilter.value
                  ? "bg-orange-500 text-white shadow-sm"
                  : "border border-gray-100 bg-white text-gray-500 hover:border-gray-200"
              }`}
            >
              {paymentFilter.label}
            </button>
          ))}
        </div>
        <PaymentLegend />
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-400">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400">
          Sin cuentas {filter === "abierto" ? "por cobrar" : filter === "cerrado" ? "cerradas" : ""}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {pagedGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onSelect={handleSelect}
              onPrint={handlePrint}
              printing={Boolean(printingGroup)}
            />
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <p className="whitespace-nowrap text-sm text-gray-500">
            Página {currentPage} de {totalPages} · {filtered.length} cuentas
          </p>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <label className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-gray-500">
              <span>Mostrar</span>
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                className="h-10 w-20 shrink-0 rounded-lg border border-gray-200 bg-white px-3 pr-7 text-sm text-gray-700 shadow-sm"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1 || loading}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages || loading}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {selectedGroup && !loadingPayment && (
        <PaymentModal
          group={selectedGroup}
          total={selectedTotal}
          existingPayment={existingPayment}
          onPay={handlePay}
          onClose={handleClose}
        />
      )}

      {loadingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
          <div className="rounded-2xl bg-white px-8 py-6 text-sm text-gray-500 shadow-xl">
            Cargando pago...
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentList({
  payments,
  tableNames,
  onSelect,
  onPrintReceipt,
  printingReceiptId,
}) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
              <th className="px-4 py-3 font-semibold">Fecha y hora</th>
              <th className="px-4 py-3 font-semibold">Cliente</th>
              <th className="px-4 py-3 font-semibold">Mesa</th>
              <th className="px-4 py-3 text-right font-semibold">Monto pagado</th>
              <th className="px-4 py-3 font-semibold">Pago</th>
              <th className="px-2 py-3 font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, index) => (
              <tr
                key={payment.payment_id ?? index}
                className="border-b border-gray-100 text-sm transition last:border-0 hover:bg-gray-50"
              >
                  <td className="px-4 py-4 text-gray-600">{formatDateTime(payment.pagado_at)}</td>
                  <td className="px-4 py-4 font-medium text-gray-700">
                    {displayValue(payment.customer_name)}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {formatTableName(payment.table_id, tableNames)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-gray-800">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-gray-500">
                    #{shortId(payment.payment_id)}
                  </td>
                  <td className="px-2 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelect(payment.payment_id)}
                        className="rounded-xl border border-orange-200 px-3 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                      >
                        Ver detalle
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrintReceipt(payment)}
                        disabled={Boolean(printingReceiptId)}
                        className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-orange-200 hover:text-orange-600 disabled:cursor-wait disabled:opacity-60"
                      >
                        Imprimir boleta
                      </button>
                    </div>
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {payments.map((payment, index) => {
          return (
            <div
              key={payment.payment_id ?? index}
              className="w-full rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-400">#{shortId(payment.payment_id)}</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {displayValue(payment.customer_name)}
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-800">{formatCurrency(payment.amount)}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500">
                <span>{formatDateTime(payment.pagado_at)}</span>
                <span>{formatTableName(payment.table_id, tableNames)}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(payment.payment_id)}
                  className="rounded-xl border border-orange-200 px-3 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  Ver detalle
                </button>
                <button
                  type="button"
                  onClick={() => onPrintReceipt(payment)}
                  disabled={Boolean(printingReceiptId)}
                  className="rounded-xl border border-gray-200 px-2 py-2 text-xs font-semibold text-gray-600 transition hover:border-orange-200 hover:text-orange-600 disabled:cursor-wait disabled:opacity-60"
                >
                  Imprimir boleta
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function PaymentsPage() {
  const initialRange = useMemo(() => getRangeForPreset("hoy"), []);
  const [range, setRange] = useState(initialRange);
  const [preset, setPreset] = useState("hoy");
  const [activeSection, setActiveSection] = useState("cobrar");
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [printingReceiptId, setPrintingReceiptId] = useState(null);
  const {
    report,
    tableNames,
    loading,
    error,
    reload,
  } = usePaymentsReport(range.from, range.to);

  const payments = report?.payments ?? [];
  const selectedPayment = payments.find(
    (payment) => payment.payment_id === selectedPaymentId
  );

  const handleRangeChange = ({ preset: nextPreset, from, to }) => {
    setPreset(nextPreset);
    setRange({ from, to });
    setSelectedPaymentId(null);
  };

  const handleReportClick = () => {
    setActiveSection("reporte");
    reload();
  };

  const handleSelectPayment = (paymentId) => setSelectedPaymentId(paymentId);

  const handlePrintReportReceipt = async (payment) => {
    const paymentId = payment?.payment_id;
    if (!isUuid(paymentId)) {
      showPrintNotice(
        "error",
        "No se puede imprimir la boleta: el ID del pago no es un UUID válido."
      );
      return;
    }

    setPrintingReceiptId(paymentId);
    const printPath = `/payments/${paymentId}/print-receipt`;
    try {
      await printAndDownload({
        label: "boleta",
        printPath,
        pdfPath: `${printPath}/pdf`,
        fileName: `boleta-${paymentId}.pdf`,
        print: () => printPaymentReceipt(paymentId),
        fetchPdf: () => getPaymentReceiptPdf(paymentId),
      });
    } finally {
      setPrintingReceiptId(null);
    }
  };

  return (
    <div className="mx-auto w-full px-4 py-6 sm:px-6 lg:px-10">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800">Pagos</h1>
        <p className="mt-1 text-sm text-gray-500">
          {activeSection === "cobrar"
            ? "Selecciona una cuenta entregada para realizar el cobro."
            : "Reporte detallado de pagos realizados por rango de fechas."}
        </p>
      </div>

      <div className="mb-5 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveSection("cobrar")}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSection === "cobrar"
              ? "bg-orange-500 text-white shadow-sm"
              : "border border-gray-100 bg-white text-gray-500"
          }`}
        >
          Cobrar
        </button>
        <button
          type="button"
          onClick={handleReportClick}
          className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSection === "reporte"
              ? "bg-orange-500 text-white shadow-sm"
              : "border border-gray-100 bg-white text-gray-500"
          }`}
        >
          Reporte
        </button>
      </div>

      {activeSection === "cobrar" ? (
        <PaymentCollectionSection />
      ) : (
        <>
          <DateRangeFilter activePreset={preset} onChange={handleRangeChange} />

          {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center text-sm text-gray-400 shadow-sm">
          Cargando reporte...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center shadow-sm">
          <p className="font-semibold text-red-700">Error al cargar el reporte</p>
          <p className="mt-2 text-sm text-red-600">{errorMessage(error)}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
          ) : report ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
            <span>
              Rango: {formatDate(report.date_from)} - {formatDate(report.date_to)}
            </span>
            <span>Total general del rango</span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <SummaryCard
              icon={Wallet}
              label="Total ingresado"
              value={formatCurrency(report.total_revenue)}
              detail="Total general del rango"
            />
            <SummaryCard
              icon={ReceiptText}
              label="Cantidad de pagos"
              value={displayValue(report.total_paid)}
            />
            <PaymentMethods methods={report.payment_methods} />
          </div>

          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
              <span className="rounded-xl bg-orange-50 p-2 text-orange-500">
                <CreditCard size={19} />
              </span>
              <div>
                <h2 className="font-semibold text-gray-800">Pagos realizados</h2>
                <p className="text-xs text-gray-400">{payments.length} pago{payments.length !== 1 ? "s" : ""}</p>
              </div>
            </div>

            {payments.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-gray-400">
                Sin pagos en el rango seleccionado.
              </p>
            ) : (
              <PaymentList
                payments={payments}
                tableNames={tableNames}
                onSelect={handleSelectPayment}
                onPrintReceipt={handlePrintReportReceipt}
                printingReceiptId={printingReceiptId}
              />
            )}
          </section>

          {selectedPayment && (
            <PaymentDetailModal
              payment={selectedPayment}
              tableNames={tableNames}
              onClose={() => setSelectedPaymentId(null)}
            />
          )}
        </div>
          ) : null}
        </>
      )}
    </div>
  );
}
