
import { useState, useEffect, useCallback } from "react";

import {
  getCategories,
  createCategory,
  updateCategory,
  changeCategoryStatus,
} from "../services/categoryService";

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const load = useCallback(async (nextPage, nextPageSize) => {
    setLoading(true);
    setError("");

    try {
      let payload = await getCategories(nextPage, nextPageSize);

      if (
        payload.items.length === 0 &&
        nextPage > 1 &&
        payload.total <= (nextPage - 1) * nextPageSize
      ) {
        payload = await getCategories(nextPage - 1, nextPageSize);
      }

      setCategories(payload.items ?? []);
      setTotal(Number(payload.total ?? payload.items?.length ?? 0));
      setPage(Number(payload.page ?? nextPage));
      setPageSize(Number(payload.page_size ?? nextPageSize));

      return payload;
    } catch (e) {
      console.error("Error al cargar categorías:", e);
      setError("No se pudieron cargar las categorías.");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page, pageSize).catch(() => {});
  }, [page, pageSize, load]);

  const create = async (data) => {
    await createCategory(data);
    await load(1, pageSize);
  };

  const update = async (id, data) => {
    await updateCategory(id, data);
    await load(page, pageSize);
  };

  const changeStatus = async (id, isActive) => {
    await changeCategoryStatus(id, isActive);
    await load(page, pageSize);
  };

  return {
    categories,
    loading,
    error,
    page,
    pageSize,
    total,
    setPage,
    setPageSize,
    create,
    update,
    changeStatus,
  };
}
