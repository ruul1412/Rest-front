
import { useState, useEffect, useCallback } from "react";

import {
  getProducts,
  getProductTypes,
  createProduct,
  updateProduct,
  deleteProduct,
  getVariants,
  createVariant,
  updateVariant,
  deleteVariant,
  restoreVariant,
} from "../services/productService";

import { getCategories } from "../../categories/services/categoryService";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  // -----------------------------------------
  // FILTROS
  // -----------------------------------------

  const [categoryId, setCategoryId] = useState(null);
  const [isActive, setIsActive] = useState(null);
  const [isAvailable, setIsAvailable] = useState(null);

  // -----------------------------------------
  // PAGINACIÓN
  // -----------------------------------------

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  // -----------------------------------------
  // CARGAR DATOS
  // -----------------------------------------

  const load = useCallback(async (
    nextPage,
    nextPageSize,
    nextCategoryId,
    nextIsActive,
    nextIsAvailable
  ) => {
    setLoading(true);

    try {
      let [prodPayload, catPayload, typePayload] = await Promise.all([
        getProducts(
          nextPage,
          nextPageSize,
          nextCategoryId,
          nextIsActive,
          nextIsAvailable
        ),
        getCategories(1, 100),
        getProductTypes(),
      ]);

      // Si la página actual queda vacía,
      // regresar a la anterior.
      if (
        prodPayload.items.length === 0 &&
        nextPage > 1 &&
        prodPayload.total <= (nextPage - 1) * nextPageSize
      ) {
        nextPage -= 1;

        prodPayload = await getProducts(
          nextPage,
          nextPageSize,
          nextCategoryId,
          nextIsActive,
          nextIsAvailable
        );
      }

      setProducts(prodPayload.items ?? []);

      setTotal(
        Number(
          prodPayload.total ??
          prodPayload.items?.length ??
          0
        )
      );

      setPage(Number(prodPayload.page ?? nextPage));

      setPageSize(
        Number(prodPayload.page_size ?? nextPageSize)
      );

      setCategories(catPayload.items ?? []);
      setProductTypes(typePayload ?? []);

      return prodPayload;

    } catch (error) {
      console.error("Error al cargar productos:", error);
      throw error;

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(
      page,
      pageSize,
      categoryId,
      isActive,
      isAvailable
    ).catch(() => {});
  }, [
    page,
    pageSize,
    categoryId,
    isActive,
    isAvailable,
    load,
  ]);

  // -----------------------------------------
  // RECARGAR DATOS ACTUALES
  // -----------------------------------------

  const reload = useCallback(async (
    nextPage = page
  ) => {
    return await load(
      nextPage,
      pageSize,
      categoryId,
      isActive,
      isAvailable
    );
  }, [
    load,
    page,
    pageSize,
    categoryId,
    isActive,
    isAvailable,
  ]);

  // -----------------------------------------
  // PRODUCTOS
  // -----------------------------------------

  const create = async (data) => {
    const createdProduct = await createProduct(data);

    await reload(1);

    return createdProduct;
  };

  const update = async (id, data) => {
    const updatedProduct = await updateProduct(id, data);

    await reload();

    return updatedProduct;
  };

  const remove = async (id) => {
    await deleteProduct(id);

    await reload();
  };

  // -----------------------------------------
  // VARIANTES
  // -----------------------------------------

  const loadVariants = useCallback(async (productId) => {
    return await getVariants(productId);
  }, []);

  const addVariant = async (productId, data) => {
    await createVariant(productId, data);
    return await loadVariants(productId);
  };

  const editVariant = async (productId, variantId, data) => {
    await updateVariant(productId, variantId, data);
    return await loadVariants(productId);
  };

  const removeVariant = async (productId, variantId) => {
    await deleteVariant(productId, variantId);
    return await loadVariants(productId);
  };

  const reactivateVariant = async (productId, variantId) => {
    await restoreVariant(productId, variantId);
    return await loadVariants(productId);
  };

  // -----------------------------------------
  // RETORNO
  // -----------------------------------------

  return {
    products,
    categories,
    productTypes,
    loading,

    // Filtros
    categoryId,
    isActive,
    isAvailable,

    setCategoryId,
    setIsActive,
    setIsAvailable,

    // Paginación
    page,
    pageSize,
    total,

    setPage,
    setPageSize,

    // Productos
    create,
    update,
    remove,

    // Variantes
    loadVariants,
    addVariant,
    editVariant,
    removeVariant,
    reactivateVariant,
  };
}
