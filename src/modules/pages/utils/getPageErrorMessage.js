export const getPageErrorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail ?? error?.message;

  if (typeof detail === "string" && detail.trim()) return detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === "string"
          ? item
          : item?.msg ?? item?.message ?? JSON.stringify(item)
      )
      .join(", ");
  }

  if (detail && typeof detail === "object") {
    return detail.message ?? detail.error ?? fallback;
  }

  return fallback;
};
