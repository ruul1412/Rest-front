import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, CreditCard, ReceiptText, Wallet } from "lucide-react";
import DateRangeFilter from "../../admin/components/Daterangefilter";
import { getRangeForPreset } from "../../admin/utils/dateRanges";
import { usePaymentsReport } from "../hooks/usePaymentsReport";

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

function errorMessage(error) {
  return error?.response?.data?.detail ??
    error?.response?.data?.message ??
    error?.message ??
    "No se pudo cargar el reporte de pagos.";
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
              <th className="px-3 py-2 font-semibold">Tipo de venta</th>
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
                <td className="px-3 py-3">{displayValue(item.sale_type)}</td>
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
                <dt className="text-gray-400">Tipo de venta</dt>
                <dd className="mt-0.5 text-gray-700">{displayValue(item.sale_type)}</dd>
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

function PaymentDetail({ payment }) {
  const orders = payment.orders ?? [];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Detalle del pago #{shortId(payment.payment_id)}
          </p>
          <p className="mt-1 text-sm text-gray-500">{formatDateTime(payment.pagado_at)}</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-gray-400">Total pagado del pago</p>
          <p className="text-xl font-bold text-gray-800">{formatCurrency(payment.amount)}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">
          Este pago no tiene órdenes asociadas.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((order, index) => (
            <OrderDetail key={order.order_id ?? index} order={order} />
          ))}
        </div>
      )}
    </section>
  );
}

function PaymentList({ payments, selectedId, onSelect }) {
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
              <th className="w-10 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, index) => {
              const selected = selectedId === payment.payment_id;
              return (
                <tr
                  key={payment.payment_id ?? index}
                  onClick={() => onSelect(payment.payment_id)}
                  className={`cursor-pointer border-b border-gray-100 text-sm transition last:border-0 ${
                    selected ? "bg-orange-50" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-4 py-4 text-gray-600">{formatDateTime(payment.pagado_at)}</td>
                  <td className="px-4 py-4 font-medium text-gray-700">
                    {displayValue(payment.customer_name)}
                  </td>
                  <td className="px-4 py-4 text-gray-600">{displayValue(payment.table_id)}</td>
                  <td className="px-4 py-4 text-right font-semibold text-gray-800">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-gray-500">
                    #{shortId(payment.payment_id)}
                  </td>
                  <td className="px-2 py-4 text-gray-400">
                    {selected ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {payments.map((payment, index) => {
          const selected = selectedId === payment.payment_id;
          return (
            <button
              key={payment.payment_id ?? index}
              type="button"
              onClick={() => onSelect(payment.payment_id)}
              className={`w-full rounded-2xl border p-4 text-left shadow-sm transition ${
                selected ? "border-orange-200 bg-orange-50" : "border-gray-100 bg-white"
              }`}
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
                <span>Mesa: {displayValue(payment.table_id)}</span>
              </div>
            </button>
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
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const { report, loading, error, reload } = usePaymentsReport(range.from, range.to);

  const payments = report?.payments ?? [];
  const selectedPayment = payments.find(
    (payment) => payment.payment_id === selectedPaymentId
  );

  const handleRangeChange = ({ preset: nextPreset, from, to }) => {
    setPreset(nextPreset);
    setRange({ from, to });
    setSelectedPaymentId(null);
  };

  const handleSelectPayment = (paymentId) => {
    setSelectedPaymentId((current) => current === paymentId ? null : paymentId);
  };

  return (
    <div className="mx-auto w-full px-4 py-6 sm:px-6 lg:px-10">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800">Pagos</h1>
        <p className="mt-1 text-sm text-gray-500">
          Reporte detallado de pagos realizados por rango de fechas.
        </p>
      </div>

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
                selectedId={selectedPaymentId}
                onSelect={handleSelectPayment}
              />
            )}
          </section>

          {selectedPayment && <PaymentDetail payment={selectedPayment} />}
        </div>
      ) : null}
    </div>
  );
}
