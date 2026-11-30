import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useMe } from "./useAuth";
import {
  createReview,
  deleteReview,
  editReview,
  findUserGameReview,
  searchReviews,
  getReview,
  getUserReviews,
  hasLikedReview,
  setReviewLike,
} from "../services/reviewService";

export function useReview(reviewId, enabled = true) {
  const { data: me } = useMe();
  return useQuery({
    queryKey: ["reviews", "detail", reviewId, me?.user_id],
    queryFn: () => getReview(reviewId),
    enabled: !!reviewId && enabled,
    retry: false,
  });
}

export function useUserReviews(userId) {
  const { data: me } = useMe();
  return useInfiniteQuery({
    queryKey: ["reviews", "user", userId, me?.user_id],
    queryFn: ({ pageParam }) => getUserReviews(userId, { nextUrl: pageParam }),
    initialPageParam: null,
    getNextPageParam: (page) => page.next_url ?? undefined,
    enabled: !!userId,
    retry: false,
  });
}

export function useUserGameReview(game) {
  const { data: me } = useMe();
  return useQuery({
    queryKey: ["reviews", "game", game?.id, me?.user_id],
    queryFn: () => findUserGameReview(me.user_id, game),
    enabled: !!me && !!game,
    retry: false,
  });
}

export function useReviewLike(reviewId, enabled = true) {
  const { data: me } = useMe();
  return useQuery({
    queryKey: ["reviews", "like", reviewId, me?.user_id],
    queryFn: () => hasLikedReview(reviewId, me),
    enabled: !!me && !!reviewId && enabled,
    retry: false,
  });
}

function useReviewMutation(mutationFn) {
  const keys = [
    "reviews",
    "games",
    "game",
    "user",
    "users",
    "suggestions",
    "list",
    "listGames",
    "createdLists",
    "savedLists",
    "searchLists",
  ];
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}

export function useCreateReview() {
  return useReviewMutation(createReview);
}
export function useEditReview() {
  return useReviewMutation(editReview);
}
export function useDeleteReview() {
  return useReviewMutation(deleteReview);
}
export function useSetReviewLike() {
  return useReviewMutation(setReviewLike);
}

export function useSearchReviews(filters = {}, enabled = true, gameId = null) {
  const { data: me, isLoading } = useMe();
  return useInfiniteQuery({
    queryKey: ["reviews", "search", gameId, me?.user_id ?? null, filters],
    queryFn: ({ pageParam, signal }) => searchReviews({ ...filters, gameId, nextUrl: pageParam, signal }),
    initialPageParam: null,
    getNextPageParam: (page) => page.next_url ?? undefined,
    enabled: enabled && !isLoading,
    retry: false,
    staleTime: 30_000,
  });
}
