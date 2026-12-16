
import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Minus,
  ShoppingCart,
  ShoppingBag,
  UtensilsCrossed,
  Search,
} from "lucide-react";

import ProductCard from "./order-modal/ProductCard";
import BebidaCard from "./order-modal/BebidaCard";
import CartItem from "./order-modal/CartItem";
import useOrderCatalog from "../hooks/useOrderCatalog";
import useOrderCart from "../hooks/useOrderCart";

export default function OrderModal({
  group,
  menu,
  products,
  categories,
  onSave,
  onClose,
}) {
  const [activeCat, setActiveCat] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [orderType, setOrderType] = useState(
    group.table_id ? "mesa" : "llevar"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isLlevar = orderType === "llevar";

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const catalog = useOrderCatalog({
    products,
    categories,
    menu,
    activeCat,
    setActiveCat,
    searchTerm,
  });

  const {
    entries,
    adicionalProducts,
    catList,
    categorizedProducts,
    isBebidas,
  } = catalog;

  const cartState = useOrderCart({
    menu,
    nproducts,
    entries,
    adicionalProducts,
    isLlevar,
  });

  const {
    cart,
    descMode,
    setDescMode,
    setDescManual,
    descAuto,
    descFinal,
    totalDesc,
    totalFinal,
    totalItems,
    addToCart,
    updateQty,
    updateNote,
    removeItem,
    updateSoloSeg,
    updateEntryQty,
    addAdicional,
    updateAdicionalQty,
  } = cartState;

  // ── GUARDAR PEDIDO ────────────────────────────────

  const handleSave = async () => {
    // Evitar doble envío.
    if (saving) return;

    if (cart.length === 0) {
      setError("Agrega al menos un producto");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const items = [];

      cart.forEach((item) => {
        // Validar cantidad del producto.
        const quantity = Number(item.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new Error(
            `Cantidad inválida para ${item.product_name}`
          );
        }

        // No permitir referencias simultáneas.
        if (item.menu_slot_id && item.menu_entry_id) {
          throw new Error(
            `${item.product_name} no puede ser plato principal y entrada al mismo tiempo`
          );
        }

        // Validar adicionales.
        const adicionales = item.adicionales?.length
          ? item.adicionales.map((adicional) => {
              const adicionalQuantity = Number(adicional.quantity);

              if (
                !Number.isInteger(adicionalQuantity) ||
                adicionalQuantity <= 0
              ) {
                throw new Error(
                  `Cantidad inválida para el adicional ${adicional.product_name}`
                );
              }

              return {
                product_id: adicional.product_id,
                quantity: adicionalQuantity,
                notes: adicional.notes?.trim() || undefined,
              };
            })
          : [];

        // Agregar producto principal.
        items.push({
          product_id: item.product_id,
          quantity,
          variant_id: item.variant_id ?? undefined,
          menu_slot_id: item.menu_slot_id ?? undefined,
          menu_entry_id: item.menu_entry_id ?? undefined,
          notes: item.notes?.trim() || undefined,
          adicionales,
        });

        // Entradas asignadas desde el plato principal.
        if (item.entryQtys) {
          Object.entries(item.entryQtys).forEach(
            ([entryId, entryQuantity]) => {
              const qty = Number(entryQuantity);

              if (qty <= 0) return;

              if (!Number.isInteger(qty)) {
                throw new Error(
                  "La cantidad de entradas debe ser un número entero"
                );
              }

              const entry = entries.find(
                (e) => e.id === entryId
              );

              if (!entry) {
                throw new Error(
                  "Una de las entradas seleccionadas ya no está disponible"
                );
              }

              items.push({
                product_id: entry.product_id,
                quantity: qty,
                menu_entry_id: entry.id,
              });
            }
          );
        }
      });

      // Validar cantidad de descartables.
      const disposablesQty = Number(descFinal);

      if (
        !Number.isInteger(disposablesQty) ||
        disposablesQty < 0
      ) {
        throw new Error(
          "La cantidad de descartables no es válida"
        );
      }

      // Enviar pedido al backend.
      await onSave(group.id, {
        type: orderType,
        notes: null,
        disposables_qty: disposablesQty,
        items,
      });

      onClose();

    } catch (e) {
      const message =
        e.response?.data?.detail ??
        e.response?.data?.message ??
        e.response?.data?.errors?.[0] ??
        e.message ??
        "Error al registrar la orden";

      setError(message);

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-end lg:items-center justify-center overscroll-contain">
      <div className="relative flex h-[100dvh] lg:h-[92vh] w-full max-w-[1600px] flex-col overflow-hidden bg-slate-50 shadow-2xl lg:rounded-2xl">

        {/* HEADER */}
        <header className="z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-500">
              Nuevo pedido
            </p>

            <h2 className="truncate text-base font-bold text-slate-800 sm:text-lg">
              {group.table_number
                ? `Mesa ${group.table_number}`
                : group.customer_name}
            </h2>

            <p className="truncate text-xs text-slate-400">
              {group.customer_name}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setOrderType("mesa")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  orderType === "mesa"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <UtensilsCrossed
                  size={14}
                  className="mr-1 inline"
                />
                Mesa
              </button>

              <button
                type="button"
                onClick={() => setOrderType("llevar")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  orderType === "llevar"
                    ? "bg-white text-orange-600 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <ShoppingBag
                  size={14}
                  className="mr-1 inline"
                />
                Llevar
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar pedido"
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* CATEGORÍAS MÓVIL */}
        <nav className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-3 lg:hidden">
          {catList.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCat === cat.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </nav>

        {/* CONTENIDO PRINCIPAL */}
        <div className="flex min-h-0 flex-1 overflow-hidden">

          {/* CATEGORÍAS ESCRITORIO */}
          <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
            <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Explorar catálogo
            </p>

            <nav className="flex flex-col gap-1">
              {catList.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`flex items-center rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    activeCat === cat.id
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate">
                    {cat.name}
                  </span>
                </button>
              ))}
            </nav>
          </aside>

          {/* CATÁLOGO */}
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-slate-800 sm:text-xl">
                  {catList.find(
                    (c) => c.id === activeCat
                  )?.name ?? "Productos"}
                </h3>

                <p className="text-xs text-slate-400">
                  Selecciona los productos para agregarlos al pedido
                </p>
              </div>

              <label className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-400 sm:w-64">
                <Search size={16} />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                  placeholder="Buscar producto..."
                  className="min-w-0 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Limpiar búsqueda"
                    className="rounded p-1 hover:bg-slate-100"
                  >
                    <X size={14} />
                  </button>
                )}
              </label>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-24 pt-2 sm:px-5 lg:pb-5">
              {categorizedProducts.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center text-center text-slate-400">
                  <ShoppingBag
                    size={32}
                    className="mb-2 opacity-40"
                  />

                  <p className="text-sm font-semibold">
                    {searchTerm
                      ? "No se encontraron productos"
                      : "Sin productos disponibles"}
                  </p>

                  <p className="text-xs">
                    {searchTerm
                      ? "Prueba con otro nombre o limpia la búsqueda."
                      : "Esta sección no tiene productos disponibles."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {categorizedProducts.map((p) =>
                    isBebidas ? (
                      <BebidaCard
                        key={p.id}
                        product={p}
                        onAdd={addToCart}
                      />
                    ) : (
                      <ProductCard
                        key={p.id}
                        product={p}
                        menu={menu}
                        onAdd={addToCart}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </main>

          {/* CARRITO */}
          <aside
            className={`fixed inset-x-0 bottom-0 z-[60] flex h-[86dvh] flex-col rounded-t-3xl border border-slate-200 bg-white shadow-[0_-12px_40px_rgba(15,23,42,0.16)] transition-transform duration-300 lg:static lg:z-auto lg:h-auto lg:w-[380px] lg:shrink-0 lg:translate-y-0 lg:rounded-none lg:border-y-0 lg:border-r-0 lg:border-l lg:shadow-none ${
              showMobileCart
                ? "translate-y-0"
                : "translate-y-full"
            }`}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 font-bold text-slate-800">
                  <ShoppingCart
                    size={18}
                    className="text-indigo-600"
                  />
                  Tu pedido

                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    {totalItems}
                  </span>
                </h3>

                <p className="mt-0.5 text-xs text-slate-400">
                  Revisa los productos antes de enviar
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowMobileCart(false)}
                aria-label="Cerrar carrito"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
              >
                <X size={19} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-300">
                  <ShoppingCart size={34} />

                  <p className="text-sm font-medium">
                    Tu pedido está vacío
                  </p>

                  <p className="text-xs">
                    Agrega productos desde el catálogo.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <CartItem
                    key={item.key}
                    item={item}
                    entries={entries}
                    onQty={updateQty}
                    onNote={updateNote}
                    onRemove={removeItem}
                    onEntryQty={updateEntryQty}
                    onSoloSegundo={updateSoloSeg}
                    isLlevar={isLlevar}
                    adicionalProducts={adicionalProducts}
                    onAddAdicional={addAdicional}
                    onAdicionalQty={updateAdicionalQty}
                  />
                ))
              )}
            </div>

            <div className="shrink-0 space-y-3 border-t border-slate-100 bg-white px-4 pb-4 pt-3">
              {isLlevar && (
                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-amber-800">
                      Descartables
                    </span>

                    {descMode !== "propio" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDescMode("manual");
                            setDescManual(
                              Math.max(0, descFinal - 1)
                            );
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200 text-amber-800"
                        >
                          <Minus size={14} />
                        </button>

                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={descFinal}
                          onChange={(e) => {
                            setDescMode("manual");
                            setDescManual(
                              Number(e.target.value)
                            );
                          }}
                          className="h-8 w-14 rounded-lg border border-amber-200 bg-white text-center text-sm font-bold text-amber-800 outline-none"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setDescMode("manual");
                            setDescManual(descFinal + 1);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200 text-amber-800"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {descMode !== "propio" && (
                    <p className="mt-1 text-right text-xs font-bold text-amber-700">
                      S/{totalDesc.toFixed(2)}
                    </p>
                  )}

                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-amber-800">
                    <input
                      type="checkbox"
                      checked={descMode === "propio"}
                      onChange={(e) => {
                        setDescMode(
                          e.target.checked ? "propio" : "auto"
                        );
                        setDescManual(descAuto);
                      }}
                      className="h-4 w-4 accent-amber-600"
                    />
                    Cliente trae sus descartables
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">
                  Total del pedido
                </span>

                <span className="text-xl font-extrabold text-slate-900">
                  S/ {totalFinal.toFixed(2)}
                </span>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || cart.length === 0}
                className="w-full rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Enviando pedido..."
                  : "Enviar pedido"}
              </button>
            </div>
          </aside>
        </div>

        {/* BOTÓN FLOTANTE DEL CARRITO EN MÓVIL */}
        <button
          type="button"
          onClick={() => setShowMobileCart(true)}
          className={`fixed bottom-4 left-4 right-4 z-40 ${
            showMobileCart ? "hidden" : "flex"
          } flex items-center justify-between rounded-2xl bg-indigo-600 px-5 py-4 text-white shadow-xl shadow-indigo-900/20 lg:hidden`}
        >
          <span className="flex items-center gap-2 text-sm font-bold">
            <ShoppingCart size={18} />
            Ver pedido ({totalItems})
          </span>

          <span className="text-sm font-extrabold">
            S/ {totalFinal.toFixed(2)}
          </span>
        </button>

        {/* FONDO DEL CARRITO MÓVIL */}
        {showMobileCart && (
          <button
            type="button"
            aria-label="Cerrar pedido"
            onClick={() => setShowMobileCart(false)}
            className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden"
          />
        )}
      </div>
    </div>
  );
}
