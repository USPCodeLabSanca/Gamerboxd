import { Link, useNavigate } from "react-router-dom";
import { Bookmark, Pencil, Gamepad2 } from "lucide-react";

import OverlappingCovers from "./OverlappingCovers";

import { useSaveList, useUnsaveList, useGetListGames } from "../hooks/useLists";

import { useMe } from "../hooks/useAuth";
import { getPrivacyLabel } from "../utils/listUtils";
import { formatNumber } from "../utils/formatters";
import { getErrorMessage } from "../api/errors";

export default function ListCard({
  list,
  onEdit,
  fromSaved = false,
  compact = false,
  loadPreview = true,
}) {
  const navigate = useNavigate();

  const { data: me } = useMe();

  const { data, isLoading: gamesLoading } = useGetListGames(list.list_id, {
    pageSize: 4,
    order: "!created_at",
  }, loadPreview);

  const games = data?.pages[0]?.content ?? [];

  const totalGames = loadPreview ? data?.pages[0]?.total : undefined;

  const save = useSaveList(list.list_id);
  const unsave = useUnsaveList(list.list_id);

  const isOwner = me?.user_id === list.creator.user_id;

  const saved = !isOwner && (fromSaved || list.rel === 50);

  const pending = save.isPending || unsave.isPending;
  const error = save.error || unsave.error;

  function handleSave() {
    if (!me) {
      navigate("/login");
      return;
    }

    if (saved) {
      unsave.mutate();
    } else {
      save.mutate();
    }
  }

  return (
    <article
      className={`
        flex gap-4 p-4
        bg-dark-card border border-white/10
        rounded-xl hover:border-roxo/50
        transition-colors
        ${
          compact
            ? "flex-col items-center"
            : "flex-col sm:flex-row items-start sm:items-center"
        }
    `}
    >
      {/* Capas sobrepostas */}
      <Link to={`/lists/${list.list_id}`} className="shrink-0 mx-auto sm:mx-0">
        <OverlappingCovers
          games={loadPreview ? games : []}
          fallback={list.cover_picture}
          isLoading={loadPreview && gamesLoading}
        />
      </Link>

      {/* Informações da lista */}
      <div
        className="
                flex-1 min-w-0 w-full
                flex flex-col gap-2
            "
      >
        <Link
          to={`/lists/${list.list_id}`}
          className="
                        text-base font-semibold
                        wrap-break-word
                        hover:text-roxo transition-colors
                    "
        >
          {list.name}
        </Link>

        <Link
          to={`/profile/${list.creator.user_id}`}
          className="
                        text-xs text-zinc-400
                        hover:text-roxo transition-colors
                    "
        >
          por @{list.creator.username}
        </Link>

        {/* Privacidade e quantidade de jogos */}
        <div
          className="
                    flex flex-wrap items-center
                    gap-3 text-xs text-zinc-400
                "
        >
          <span>{getPrivacyLabel(list.privacy)}</span>

          {totalGames != null && (
            <span className="flex items-center gap-1">
              <Gamepad2 size={15} />
              {totalGames} jogos
            </span>
          )}
        </div>

        {/* Ações */}
        <div
          className="
                    flex flex-wrap items-center
                    gap-2 mt-2
                "
        >
          {isOwner ? (
            <>
              <span
                className="
                                flex items-center gap-1
                                text-xs text-zinc-400
                            "
              >
                <Bookmark size={16} />

                {formatNumber(list.saves_count)}
              </span>

              {onEdit && (
                <button
                  type="button"
                  className="btn-secondary ml-auto"
                  onClick={() => onEdit(list.list_id)}
                >
                  <Pencil size={15} />
                  Editar
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={handleSave}
              aria-pressed={saved}
              className={`btn-secondary ${
                saved ? "border-roxo/50 text-roxo" : ""
              }`}
            >
              <Bookmark size={16} fill={saved ? "currentColor" : "none"} />

              {formatNumber(list.saves_count)}

              {pending ? "Aguarde..." : saved ? "Salva" : "Salvar"}
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-400">
            {getErrorMessage(error)}
          </p>
        )}
      </div>
    </article>
  );
}
