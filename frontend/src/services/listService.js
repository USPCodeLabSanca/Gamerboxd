import { getPaginationPath } from "../utils/pagination";
import api from "../api/client";

// ==========================
// CONSULTAS
// ==========================

export async function getList(listId) {
  const res = await api.get(`/lists/${listId}`);

  return res.data;
}

export async function getCreatedLists(
  userId,
  { pageSize, cursor, search, order, nextUrl } = {},
) {
  const res = await api.get(
    getPaginationPath(`/lists/created/${userId}`, nextUrl),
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

export async function getSavedLists({
  pageSize,
  cursor,
  search,
  order,
  nextUrl,
} = {}) {
  const res = await api.get(
    getPaginationPath("/lists/save", nextUrl),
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

export async function getListGames(
  listId,
  { pageSize, cursor, search, order, nextUrl } = {},
) {
  const res = await api.get(
    getPaginationPath(`/lists/game/${listId}`, nextUrl),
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

// ==========================
// CRIAÇÃO, EDIÇÃO E EXCLUSÃO
// ==========================

export async function createList({
  name,
  description,
  privacy,
  first_games = [],
}) {
  const res = await api.post("/lists", {
    name,
    description,
    privacy,
    first_games,
  });

  return res.data;
}

export async function editList(listId, { name, description, privacy }) {
  const res = await api.put(`/lists/${listId}`, {
    name,
    description,
    privacy,
  });

  return res.data;
}

export async function deleteList(listId) {
  const res = await api.delete(`/lists/${listId}`);

  return res.data;
}

// ==========================
// LISTAS SALVAS
// ==========================

export async function saveList(listId) {
  const res = await api.post(`/lists/save/${listId}`);

  return res.data;
}

export async function unsaveList(listId) {
  const res = await api.delete(`/lists/save/${listId}`);

  return res.data;
}

// ==========================
// GERENCIAMENTO DE JOGOS
// ==========================

export async function addGameToList(listId, gameId) {
  const res = await api.post(`/lists/game/${listId}/${gameId}`);

  return res.data;
}

export async function removeGameFromList(listId, gameId) {
  const res = await api.delete(`/lists/game/${listId}/${gameId}`);

  return res.data;
}

export async function isGameInList(listId, game) {
  let nextUrl = null;

  do {
    const data = await getListGames(listId, {
      search: game.title,
      pageSize: 20,
      order: "!created_at",
      nextUrl,
    });

    const found = data.content.some((item) => item.game_id === game.id);

    if (found) return true;

    nextUrl = data.next_url;
  } while (nextUrl);

  return false;
}

// Busca global ou restrita a um jogo.
export async function searchLists({ gameId, pageSize = 10, search, order = "!save_count", nextUrl, signal } = {}) {
  const path = gameId == null ? "/lists/search" : `/lists/search/${gameId}`;
  const res = await api.get(getPaginationPath(path, nextUrl), { signal, ...(nextUrl ? {} : { params: { page_size: pageSize, search, order } }) });
  return res.data;
}
