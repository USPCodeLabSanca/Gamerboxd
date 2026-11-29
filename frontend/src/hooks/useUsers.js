import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";

import {
  blockUser,
  deleteProfile,
  editProfile,
  followUser,
  getBlocks,
  getFollowers,
  getFollowings,
  getSuggestions,
  getUser,
  getUsers,
  unblockUser,
  unfollowUser,
} from "../services/userService";

import { useMe } from "./useAuth";

export function useGetUser(userId) {
  const { data: me, isLoading } = useMe();

  return useQuery({
    queryKey: ["user", userId, me?.user_id ?? null],

    queryFn: () => getUser(userId),

    enabled: !!userId && !isLoading,

    retry: false,
  });
}

export function useEditProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    },
  });
}

export function useDeleteProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteProfile(),
    onSuccess: () => {
      queryClient.setQueryData(["me"], null);
      queryClient.removeQueries({ queryKey: ["user"], exact: false });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
    },
  });
}

export function useFollowUser(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => followUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["followings"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
      queryClient.invalidateQueries({ queryKey: ["list"] });
      queryClient.invalidateQueries({ queryKey: ["createdLists"] }),
      queryClient.invalidateQueries({ queryKey: ["searchLists"] }),
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["savedLists"] });
      queryClient.invalidateQueries({ queryKey: ["listGames"] });
    },
  });
}

export function useUnfollowUser(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unfollowUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["followings"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["suggestions"] });
      queryClient.invalidateQueries({ queryKey: ["list"] });
      queryClient.invalidateQueries({ queryKey: ["createdLists"] }),
      queryClient.invalidateQueries({ queryKey: ["searchLists"] }),
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["savedLists"] });
      queryClient.invalidateQueries({ queryKey: ["listGames"] });
    },
  });
}

export function useGetFollowers(userId, filters = {}) {
  return useInfiniteQuery({
    queryKey: ["followers", userId, filters],
    queryFn: ({ pageParam }) =>
      getFollowers(userId, {
        ...filters,
        nextUrl: pageParam,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      return lastPage.next_url ?? undefined;
    },
    retry: false,
    enabled: !!userId,
  });
}

export function useGetFollowings(userId, filters = {}) {
  return useInfiniteQuery({
    queryKey: ["followings", userId, filters],
    queryFn: ({ pageParam }) =>
      getFollowings(userId, {
        ...filters,
        nextUrl: pageParam,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      return lastPage.next_url ?? undefined;
    },
    retry: false,
    enabled: !!userId,
  });
}

export function useBlockUser(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => blockUser(userId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["user"] }),
        queryClient.invalidateQueries({ queryKey: ["blocks"] }),
        queryClient.invalidateQueries({ queryKey: ["followers"] }),
        queryClient.invalidateQueries({ queryKey: ["followings"] }),
        queryClient.invalidateQueries({ queryKey: ["listGames"] }),
        queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["suggestions"] }),
        queryClient.invalidateQueries({ queryKey: ["list"] }),
        queryClient.invalidateQueries({ queryKey: ["createdLists"] }),
      queryClient.invalidateQueries({ queryKey: ["searchLists"] }),
      queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["savedLists"] }),
        queryClient.invalidateQueries({ queryKey: ["listGames"] }),
      ]);
    },
  });
}

export function useUnblockUser(userId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unblockUser(userId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["user"] }),
        queryClient.invalidateQueries({ queryKey: ["blocks"] }),
        queryClient.invalidateQueries({ queryKey: ["followers"] }),
        queryClient.invalidateQueries({ queryKey: ["followings"] }),
        queryClient.invalidateQueries({ queryKey: ["listGames"] }),
        queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["suggestions"] }),
        queryClient.invalidateQueries({ queryKey: ["list"] }),
        queryClient.invalidateQueries({ queryKey: ["createdLists"] }),
      queryClient.invalidateQueries({ queryKey: ["searchLists"] }),
      queryClient.invalidateQueries({ queryKey: ["reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["savedLists"] }),
        queryClient.invalidateQueries({ queryKey: ["listGames"] }),
      ]);
    },
  });
}

export function useGetBlocks(filters = {}) {
  return useInfiniteQuery({
    queryKey: ["blocks", filters],
    queryFn: ({ pageParam }) =>
      getBlocks({
        ...filters,
        nextUrl: pageParam,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      return lastPage.next_url ?? undefined;
    },
    retry: false,
  });
}

export function useGetUsers(filters = {}, enabled = true) {
  const { data: me, isLoading } = useMe();

  return useInfiniteQuery({
    queryKey: ["users", me?.user_id ?? null, filters],

    queryFn: ({ pageParam, signal }) =>
      getUsers({
        ...filters,
        nextUrl: pageParam,
        signal,
      }),

    initialPageParam: null,

    getNextPageParam: (lastPage) => lastPage.next_url ?? undefined,

    retry: false,

    enabled: enabled && !isLoading,
  });
}

export function useGetSuggestions(filters = {}) {
  const { data: me } = useMe();

  return useInfiniteQuery({
    queryKey: ["suggestions", me?.user_id, filters],
    queryFn: ({ pageParam }) =>
      getSuggestions({
        ...filters,
        nextUrl: pageParam,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => {
      return lastPage.next_url ?? undefined;
    },
    retry: false,
    enabled: !!me?.user_id,
  });
}
