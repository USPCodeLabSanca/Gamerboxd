export function groupReviewsByMonth(reviews) {
  const groups = new Map();

  for (const review of reviews) {
    const [day, month, year] = review.created_at.split("/");

    const key = `${year}-${month}`;

    if (!groups.has(key)) {
      const date = new Date(Number(year), Number(month) - 1, 1);

      const label = new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
      }).format(date);

      groups.set(key, {
        key,
        label,
        reviews: [],
      });
    }

    groups.get(key).reviews.push({
      ...review,
      day: Number(day),
    });
  }

  return [...groups.values()];
}
