
import { useEffect, useMemo } from "react";

export default function useOrderCatalog({
  products = [],
  categories = [],
  menu,
  activeCat,
  setActiveCat,
  searchTerm = "",
}) {
  const menuIsActive = menu?.is_active === true;

  // Entradas activas seleccionadas en el menú.
  const entries = useMemo(
    () =>
      menuIsActive
        ? (menu?.entries ?? []).filter(
            (entry) => entry.is_active === true
          )
        : [],
    [menu, menuIsActive]
  );

  // Slots disponibles del menú.
  const availableSlots = useMemo(
    () =>
      menuIsActive
        ? (menu?.slots ?? []).filter(
            (slot) => slot.is_available === true
          )
        : [],
    [menu, menuIsActive]
  );

  const menuProductIds = useMemo(
    () => new Set(availableSlots.map((slot) => slot.product_id)),
    [availableSlots]
  );

  // Productos principales seleccionados en slots disponibles.
  const menuProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.role_code === "PRODUCT" &&
          product.menu_role === "MAIN" &&
          menuProductIds.has(product.id)
      ),
    [products, menuProductIds]
  );

  // Productos correspondientes a las entradas del menú.
  const entriesProducts = useMemo(() => {
    const entryProductIds = new Set(
      entries.map((entry) => entry.product_id)
    );

    return products.filter(
      (product) =>
        product.role_code === "PRODUCT" &&
        product.menu_role === "ENTRY" &&
        entryProductIds.has(product.id)
    );
  }, [products, entries]);

  // Productos adicionales.
  const adicionalProducts = useMemo(
    () =>
      products.filter(
        (product) => product.role_code === "ADD_ON"
      ),
    [products]
  );

  // Productos de venta normal.
  const regularProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.role_code === "PRODUCT" &&
          product.menu_role === "NONE"
      ),
    [products]
  );

  // Catálogo sin duplicados.
  const allCatalogProducts = useMemo(() => {
    const unique = new Map();

    [
      ...menuProducts,
      ...entriesProducts,
      ...adicionalProducts,
      ...regularProducts,
    ].forEach((product) => {
      if (product?.id && !unique.has(product.id)) {
        unique.set(product.id, product);
      }
    });

    return [...unique.values()];
  }, [
    menuProducts,
    entriesProducts,
    adicionalProducts,
    regularProducts,
  ]);

  // Categorías de navegación.
  const catList = useMemo(() => {
    const categoryItems = categories
      .filter((category) => {
        if (
          category.is_active === false ||
          category.role_code !== "PRODUCT" ||
          category.menu_role !== "NONE"
        ) {
          return false;
        }

        return regularProducts.some(
          (product) => product.category_id === category.id
        );
      })
      .map((category) => ({
        id: category.id,
        name: category.name,
      }));

    return [
      { id: "all", name: "Todos" },

      ...(menuProducts.length
        ? [{ id: "menu", name: "Menús" }]
        : []),

      ...(entriesProducts.length
        ? [{ id: "entradas_hoy", name: "Entradas" }]
        : []),

      ...categoryItems,

      ...(adicionalProducts.length
        ? [{ id: "adicionales", name: "Adicionales" }]
        : []),
    ];
  }, [
    categories,
    regularProducts,
    menuProducts,
    entriesProducts,
    adicionalProducts,
  ]);

  // Productos de la categoría seleccionada.
  const categorizedProducts = useMemo(() => {
    let result;

    switch (activeCat) {
      case "all":
        result = allCatalogProducts;
        break;

      case "menu":
        result = menuProducts;
        break;

      case "entradas_hoy":
        result = entriesProducts;
        break;

      case "adicionales":
        result = adicionalProducts;
        break;

      default:
        result = regularProducts.filter(
          (product) => product.category_id === activeCat
        );
    }

    const term = searchTerm.trim().toLocaleLowerCase();

    if (!term) return result;

    return result.filter((product) =>
      (product.name ?? "")
        .toLocaleLowerCase()
        .includes(term)
    );
  }, [
    activeCat,
    allCatalogProducts,
    menuProducts,
    entriesProducts,
    adicionalProducts,
    regularProducts,
    searchTerm,
  ]);

  // Corregir categoría seleccionada si desaparece.
  useEffect(() => {
    if (!catList.some((category) => category.id === activeCat)) {
      setActiveCat(catList[0]?.id ?? "all");
    }
  }, [catList, activeCat, setActiveCat]);

  // Identificar bebidas.
  const isBebidas = useMemo(() => {
    const category = categories.find(
      (item) => item.id === activeCat
    );

    return (category?.name ?? "")
      .trim()
      .toLowerCase()
      .includes("bebida");
  }, [activeCat, categories]);

  return {
    entries,
    availableSlots,
    menuProducts,
    entriesProducts,
    adicionalProducts,
    regularProducts,
    allCatalogProducts,
    catList,
    categorizedProducts,
    isBebidas,
  };
}
