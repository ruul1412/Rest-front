
import { useState, useEffect, useCallback } from "react";

import {
  getCategories,
  getProductTypes,
  createCategory,
  updateCategory,
  changeCategoryStatus,
} from "../services/categoryService";

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [productTypes, setProductTypes] = useState([]);

  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (targetPage = page) => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCategories(targetPage, pageSize);

      if (result.items.length === 0 && targetPage > 1) {
        return await load(targetPage - 1);
      }

      setCategories(result.items);
      setTotal(result.total);
      setPage(result.page);
      setPageSize(result.page_size);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar categorías");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  const loadProductTypes = useCallback(async () => {
    try {
      const result = await getProductTypes();
      setProductTypes(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Error al cargar tipos de producto"
      );
      throw err;
    }
  }, []);

  useEffect(() => {
    load();
    loadProductTypes();
  }, [load, loadProductTypes]);

  const create = async (data) => {
    await createCategory(data);
    await load(1);
  };

  const update = async (id, data) => {
    await updateCategory(id, data);
    await load(page);
  };

  const changeStatus = async (id, isActive) => {
    await changeCategoryStatus(id, isActive);
    await load(page);
  };

  return {
    categories,
    productTypes,
    total,
    page,
    pageSize,
    loading,
    error,
    setPage,
    setPageSize,
    load,
    create,
    update,
    changeStatus,
  };
}
