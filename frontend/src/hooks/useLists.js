import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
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

export function useGetCreatedLists(userId, filters = {}, enabled = true) {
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

    enabled: !!userId && !isLoading && enabled,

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

    enabled: !!listId && !isLoading,

    retry: false,
  });
}

// ==========================
// AUXILIAR PARA MUTATIONS
// ==========================

function useListMutation(mutationFn, keys) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all(keys.map(queryKey =>
      queryClient.invalidateQueries({ queryKey })
    )),
  });
}

const collections = [["createdLists"], ["savedLists"]];
const memberCounts = [["users"], ["suggestions"]];
const detail = listId => [["list", listId], ["listGames", listId]];

export function useCreateList() {
  return useListMutation(createList, [...collections, ...memberCounts]);
}
export function useEditList(listId) {
  return useListMutation(data => editList(listId, data),
    [...detail(listId), ...collections, ["user"]]);
}
export function useDeleteList(listId) {
  return useListMutation(() => deleteList(listId),
    [...detail(listId), ...collections, ...memberCounts]);
}
export function useSaveList(listId) {
  return useListMutation(() => saveList(listId), [["list", listId], ...collections]);
}
export function useUnsaveList(listId) {
  return useListMutation(() => unsaveList(listId), [["list", listId], ...collections]);
}
export function useAddGameToList(listId) {
  return useListMutation(gameId => addGameToList(listId, gameId),
    [...detail(listId), ...collections]);
}
export function useRemoveGameFromList(listId) {
  return useListMutation(gameId => removeGameFromList(listId, gameId),
    [...detail(listId), ...collections]);
}
