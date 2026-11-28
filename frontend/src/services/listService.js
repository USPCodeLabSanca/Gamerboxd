import api from "../api/client";

export async function getListGames(
  listId,
  { pageSize, cursor, search, order, nextUrl } = {},
) {
  const res = await api.get(
    nextUrl || `/lists/game/${listId}`,
    nextUrl
      ? {}
      : {
          params: {
            page_size: pageSize,
            cursor,
            search,
            order,
          },
        },
  );

  return res.data;
}
