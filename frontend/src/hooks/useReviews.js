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
  getReview,
  getUserReviews,
  getReviewStatuses,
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

export function useReviewStatuses(games) {
  const { data: me } = useMe();
  const ids = [...new Set(games.map(game => game.id))].sort((a, b) => a - b);
  return useQuery({
    queryKey: ["reviews", "statuses", me?.user_id, ids],
    queryFn: ({ signal }) => getReviewStatuses(ids, signal),
    enabled: !!me?.user_id && ids.length > 0,
    staleTime: 120_000,
    select: rows => Object.fromEntries(rows.map(row => [row.game_id, row])),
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
  return useListLikeMutation();
}

// Liking a review does not change game ratings or a user's game collection.
function useListLikeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setReviewLike,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"], predicate: query => query.queryKey[1] !== "statuses" && query.queryKey[1] !== "game" }),
  });
}
