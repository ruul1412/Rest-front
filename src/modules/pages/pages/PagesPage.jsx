import { useCallback, useEffect, useState } from "react";
import PagesTable from "../components/PagesTable";
import {
  createPage,
  deletePage,
  getPages,
  updatePage,
} from "../services/pageService";
import { getPageErrorMessage } from "../utils/getPageErrorMessage";

export default function PagesPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setPages(await getPages());
    } catch (loadError) {
      setError(
        getPageErrorMessage(
          loadError,
          "Ocurrió un error al cargar las páginas."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getPages()
      .then((loadedPages) => {
        if (active) setPages(loadedPages);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            getPageErrorMessage(
              loadError,
              "Ocurrió un error al cargar las páginas."
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (data) => {
    await createPage(data);
    await refresh();
  };

  const handleUpdate = async (id, data) => {
    await updatePage(id, data);
    await refresh();
  };

  const handleDelete = async (id) => {
    await deletePage(id);
    await refresh();
  };

  return (
    <div className="mx-auto w-full px-4 py-6 md:px-10">
      <PagesTable
        pages={pages}
        loading={loading}
        error={error}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onRefresh={() => void refresh()}
      />
    </div>
  );
}
