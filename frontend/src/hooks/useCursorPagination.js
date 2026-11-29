import { useState } from "react";

export function useCursorPagination(query, pageSize) {
  const [page, setPage] = useState(1);

  const pages = query.data?.pages ?? [];
  const total = pages[0]?.total ?? 0;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const currentPage = Math.min(
    page,
    Math.max(1, Math.min(pages.length, totalPages)),
  );

  const items = pages[currentPage - 1]?.content ?? [];

  const canGoNext = currentPage < pages.length || !!query.hasNextPage;

  async function next() {
    if (query.isFetching) return;

    if (currentPage < pages.length) {
      setPage(currentPage + 1);
      return;
    }

    if (query.hasNextPage) {
      const result = await query.fetchNextPage();

      if (result.isSuccess && result.data?.pages.length > currentPage) {
        setPage(currentPage + 1);
      }
    }
  }

  function previous() {
    setPage(Math.max(1, currentPage - 1));
  }

  return {
    items,
    total,
    page: currentPage,
    totalPages,
    canGoNext,
    next,
    previous,
    loading: query.isFetchingNextPage,
  };
}
