
import { useEffect, useMemo } from "react";

export default function useOrderCatalog({
  products = [],
  categories = [],
  menu,
  activeCat,
  setActiveCat,
  searchTerm = "",
}) {
  // Solo ofrecer el menú cuando está activo.
  const menuIsActive = menu?.is_active === true;

  // Entradas seleccionadas y activas para el menú del día.
  const entries = useMemo(
    () =>
      menuIsActive
        ? (menu?.entries ?? []).filter(
            (entry) => entry.is_active
          )
        : [],
    [menu, menuIsActive]
  );

  // Productos principales seleccionados en los slots del menú.
  const menuProductIds = useMemo(
    () =>
      new Set(
        menuIsActive
          ? (menu?.slots ?? []).map((slot) => slot.product_id)
          : []
      ),
    [menu, menuIsActive]
  );

  // Platos principales: MAIN y seleccionados en el menú.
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

  // Entradas: ENTRY y seleccionadas para el día.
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

  // Adicionales.
  const adicionalProducts = useMemo(
    () =>
      products.filter(
        (product) => product.role_code === "ADD_ON"
      ),
    [products]
  );

  // Productos de venta normal.
  // MAIN y ENTRY nunca se clasifican como carta.
  const regularProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.role_code === "PRODUCT" &&
          product.menu_role === "NONE"
      ),
    [products]
  );

  // Catálogo general sin duplicados.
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
  // No dependemos de nombres: menu_role y role_code
  // determinan qué categorías aparecen.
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

  // Productos según categoría seleccionada.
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

  // Cambiar de categoría si la actual deja de existir.
  useEffect(() => {
    if (!catList.some((category) => category.id === activeCat)) {
      setActiveCat(catList[0]?.id ?? "all");
    }
  }, [catList, activeCat, setActiveCat]);

  // Identificar bebidas para su presentación visual.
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
