import ReviewItem from "../Components/ReviewItem";
import { useUserReviews } from "../../../hooks/useReviews";
import { getErrorMessage } from "../../../api/errors";

export default function RecentReviews({ user, onViewAll }) {
  const { data, isLoading, error } = useUserReviews(user.user_id);

  const reviews = data?.pages[0]?.content.slice(0, 3) ?? [];
  return (
    <div className="flex flex-col gap-4 items-start w-full">
      <h2 className="text-[#939191] text-[20px]">Últimas Avaliações</h2>
      {isLoading && <p>Carregando reviews...</p>}
      {error && <p role="alert">{getErrorMessage(error)}</p>}
      {!isLoading && !error && reviews.length === 0 && (
        <p>Nenhuma review disponível.</p>
      )}
      {reviews.map((review) => (
        <ReviewItem key={review.review_id} review={review} />
      ))}
      {onViewAll && reviews.length > 0 && (
        <button
          type="button"
          onClick={onViewAll}
          className="
            text-sm text-zinc-400
            hover:text-purple-400 transition-colors
            hover:cursor-pointer
        "
        >
          Ver diário →
        </button>
      )}
    </div>
  );
}
