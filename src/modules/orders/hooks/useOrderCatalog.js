
import { useEffect, useMemo } from "react";

const NOMBRES_EXCLUIDOS_DEL_NAV = new Set([
  "menú del día",
  "menu del dia",
  "menú",
  "menu",
]);

const ROLES_ESPECIALES = new Set([
  "MENU_MAIN",
  "MENU_ENTRY",
  "ADD_ON",
]);

export default function useOrderCatalog({
  products = [],
  categories = [],
  menu,
  activeCat,
  setActiveCat,
  searchTerm,
}) {
  const entries = menu?.entries ?? [];

  // Identificar productos que pertenecen a los slots del menú.
  const menuProductIds = useMemo(
    () => new Set(
      (menu?.slots ?? []).map(slot => slot.product_id)
    ),
    [menu]
  );

  // Productos del menú.
  const menuProducts = useMemo(
    () => products.filter(product =>
      menuProductIds.has(product.id)
    ),
    [products, menuProductIds]
  );

  // Entradas disponibles.
  const entriesProducts = useMemo(
    () => products.filter(
      product => product.role_code === "MENU_ENTRY"
    ),
    [products]
  );

  // Adicionales disponibles.
  const adicionalProducts = useMemo(
    () => products.filter(
      product => product.role_code === "ADD_ON"
    ),
    [products]
  );

  // Productos regulares.
  const regularProducts = useMemo(
    () => products.filter(
      product => !ROLES_ESPECIALES.has(product.role_code)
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
    ].forEach(product => {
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
      .filter(category => {
        if (category.is_additional) return false;

        const normalizedName = (category.name ?? "")
          .trim()
          .toLowerCase();

        if (NOMBRES_EXCLUIDOS_DEL_NAV.has(normalizedName)) {
          return false;
        }

        return regularProducts.some(
          product => product.category_id === category.id
        );
      })
      .map(category => ({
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

  // Productos según categoría y búsqueda.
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
          product => product.category_id === activeCat
        );
    }

    const term = searchTerm.trim().toLocaleLowerCase();

    if (!term) return result;

    return result.filter(product =>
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
    if (!catList.some(category => category.id === activeCat)) {
      setActiveCat(catList[0]?.id ?? "all");
    }
  }, [catList, activeCat, setActiveCat]);

  // Identificar si la categoría seleccionada corresponde a bebidas.
  const isBebidas = useMemo(() => {
    const category = categories.find(
      item => item.id === activeCat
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
