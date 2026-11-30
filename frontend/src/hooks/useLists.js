import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  useQueries,
} from "@tanstack/react-query";

import {
  searchLists,
  getList,
  getCreatedLists,
  getSavedLists,
  getListGames,
  createList,
  editList,
  deleteList,
  saveList,
  unsaveList,
  addGameToList,
  removeGameFromList,
  isGameInList,
} from "../services/listService";

import { useMe } from "./useAuth";

// ==========================
// CONSULTAS
// ==========================

export function useGetList(listId) {
  const { data: me, isLoading } = useMe();

  return useQuery({
    queryKey: ["list", listId, me?.user_id ?? null],

    queryFn: () => getList(listId),

    enabled: !!listId && !isLoading,

    retry: false,
  });
}

export function useGetCreatedLists(userId, filters = {}) {
  const { data: me, isLoading } = useMe();

  return useInfiniteQuery({
    queryKey: ["createdLists", userId, me?.user_id ?? null, filters],

    queryFn: ({ pageParam }) =>
      getCreatedLists(userId, {
        ...filters,
        nextUrl: pageParam,
      }),

    initialPageParam: null,

    getNextPageParam: (lastPage) => lastPage.next_url ?? undefined,

    enabled: !!userId && !isLoading,

    retry: false,
  });
}

export function useGetSavedLists(filters = {}, enabled = true) {
  const { data: me } = useMe();

  return useInfiniteQuery({
    queryKey: ["savedLists", me?.user_id, filters],

    queryFn: ({ pageParam }) =>
      getSavedLists({
        ...filters,
        nextUrl: pageParam,
      }),

    initialPageParam: null,

    getNextPageParam: (lastPage) => lastPage.next_url ?? undefined,

    enabled: !!me?.user_id && enabled,

    retry: false,
  });
}

export function useGetListGames(listId, filters = {}, enabled = true) {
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

    enabled: !!listId && !isLoading && enabled,

    retry: false,
  });
}

export function useGameListMemberships(lists, game) {
  const { data: me } = useMe();

  return useQueries({
    queries: lists.map((list) => ({
      queryKey: [
        "listGames",
        list.list_id,
        "membership",
        me?.user_id,
        game.id,
        game.title,
      ],

      queryFn: () => isGameInList(list.list_id, game),

      enabled: !!me?.user_id && !!game.id,

      staleTime: 60_000,

      retry: false,
    })),
  });
}

// ==========================
// AUXILIAR PARA MUTATIONS
// ==========================

function useListMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onSuccess: async () => {
      const keys = [
        "list",
        "createdLists",
        "savedLists",
        "searchLists",
        "listGames",
        "user",
        "users",
        "suggestions",
        "me",
      ];

      await Promise.all(
        keys.map((key) =>
          queryClient.invalidateQueries({
            queryKey: [key],
          }),
        ),
      );
    },
  });
}

// ==========================
// CRIAÇÃO, EDIÇÃO E EXCLUSÃO
// ==========================

export function useCreateList() {
  return useListMutation(createList);
}

export function useEditList(listId) {
  return useListMutation((data) => editList(listId, data));
}

export function useDeleteList(listId) {
  return useListMutation(() => deleteList(listId));
}

// ==========================
// LISTAS SALVAS
// ==========================

export function useSaveList(listId) {
  return useListMutation(() => saveList(listId));
}

export function useUnsaveList(listId) {
  return useListMutation(() => unsaveList(listId));
}

// ==========================
// GERENCIAMENTO DE JOGOS
// ==========================

export function useAddGameToList(listId) {
  return useListMutation((gameId) => addGameToList(listId, gameId));
}

export function useRemoveGameFromList(listId) {
  return useListMutation((gameId) => removeGameFromList(listId, gameId));
}

export function useSearchLists(filters = {}, enabled = true, gameId = null) {
  const { data: me, isLoading } = useMe();
  return useInfiniteQuery({
    queryKey: ["searchLists", gameId, me?.user_id ?? null, filters],
    queryFn: ({ pageParam, signal }) => searchLists({ ...filters, gameId, nextUrl: pageParam, signal }),
    initialPageParam: null,
    getNextPageParam: (page) => page.next_url ?? undefined,
    enabled: enabled && !isLoading,
    retry: false,
    staleTime: 30_000,
  });
}
