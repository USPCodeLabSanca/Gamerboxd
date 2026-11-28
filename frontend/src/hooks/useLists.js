import { useInfiniteQuery } from "@tanstack/react-query";
import { getListGames } from "../services/listService";
import { useMe } from "./useAuth";

export function useGetListGames(listId, filters = {}) {
  const { data: me, isLoading } = useMe();

  return useInfiniteQuery({
    queryKey: ["listGames", listId, me?.user_id ?? null, filters],

    queryFn: ({ pageParam }) =>
      getListGames(listId, {
        ...filters,
        nextUrl: pageParam,
      }),

    initialPageParam: null,

    getNextPageParam: (lastPage) => lastPage.next_url ?? undefined,

    retry: false,

    enabled: !!listId && !isLoading,
  });
}
