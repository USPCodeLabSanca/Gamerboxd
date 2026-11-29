import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

import { X, Plus, Search, Globe, Users, Lock, Gamepad2 } from "lucide-react";

import {
  useCreateList,
  useEditList,
  useGetList,
} from "../../../hooks/useLists";

import { useGames } from "../../../hooks/useGames";
import { useDebounce } from "../../../hooks/useDebounce";
import { getErrorMessage } from "../../../api/errors";

import {
  PRIVACY_OPTIONS,
  LIST_PRIVACY,
  isBasicList,
} from "../../../utils/listUtils";

export default function EditListModal({ listId, onClose }) {
  const isEditing = !!listId;

  const { data: list, isLoading, isError, error } = useGetList(listId);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <div
      className="
                fixed inset-0 z-100
                bg-black/70 backdrop-blur-sm
                flex items-center justify-center p-4
            "
    >
      <div
        className="
                bg-cinza
                border border-white/10
                rounded-2xl shadow-2xl
                w-full max-w-xl
                max-h-[90vh] overflow-y-auto
                p-6 text-white
            "
      >
        <div
          className="
                    flex items-center justify-between mb-6
                "
        >
          <h2 className="text-xl font-semibold">
            {isEditing ? "Editar lista" : "Criar lista"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="text-zinc-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {isEditing && isLoading ? (
          <p className="text-zinc-400 py-8">Carregando lista...</p>
        ) : isEditing && isError ? (
          <p className="text-red-400">{getErrorMessage(error)}</p>
        ) : (
          (!isEditing || list) && (
            <ListForm key={listId ?? "new"} list={list} onClose={onClose} />
          )
        )}
      </div>
    </div>,

    document.body,
  );
}

function ListForm({ list, onClose }) {
  const isEditing = !!list;
  const basicList = isBasicList(list);

  const [name, setName] = useState(list?.name ?? "");

  const [description, setDescription] = useState(list?.description ?? "");

  const [privacy, setPrivacy] = useState(list?.privacy ?? LIST_PRIVACY.PUBLIC);

  const [selectedGames, setSelectedGames] = useState([]);

  const [formError, setFormError] = useState("");
  const [warning, setWarning] = useState("");

  const createMutation = useCreateList();
  const editMutation = useEditList(list?.list_id);

  const isPending = createMutation.isPending || editMutation.isPending;

  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setWarning("");

    if (!name.trim()) {
      setFormError("Informe o nome da lista.");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      privacy,
    };

    try {
      if (isEditing) {
        await editMutation.mutateAsync(payload);
      } else {
        const result = await createMutation.mutateAsync({
          ...payload,

          first_games: selectedGames.map((game) => game.game_id),
        });

        if (result.not_included?.length > 0) {
          setWarning(
            "Lista criada, mas alguns jogos não puderam ser adicionados.",
          );

          return;
        }
      }

      onClose();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Nome da lista */}
      <div className="flex flex-col gap-2">
        <label htmlFor="list-name" className="text-sm text-white/70">
          Nome da lista
        </label>

        <input
          id="list-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={45}
          disabled={basicList || isPending}
          required
          className="
                        w-full bg-black/20
                        rounded-lg border border-white/10
                        px-4 py-3 outline-none
                        focus:border-roxo
                        disabled:opacity-50
                    "
        />

        <span className="text-xs text-zinc-500 text-right">
          {name.length}/45
        </span>
      </div>

      {/* Descrição */}
      <div className="flex flex-col gap-2">
        <label htmlFor="list-description" className="text-sm text-white/70">
          Descrição
        </label>

        <textarea
          id="list-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={300}
          disabled={basicList || isPending}
          rows={3}
          placeholder="Descreva sua lista..."
          className="
                        w-full bg-black/20 resize-none
                        rounded-lg border border-white/10
                        px-4 py-3 outline-none
                        focus:border-roxo
                        disabled:opacity-50
                    "
        />

        <span className="text-xs text-zinc-500 text-right">
          {description.length}/300
        </span>
      </div>

      {/* Privacidade */}
      <fieldset disabled={isPending} className="flex flex-col gap-3">
        <legend className="text-sm text-white/70 mb-3">
          Quem pode visualizar esta lista?
        </legend>

        {PRIVACY_OPTIONS.map((option) => {
          const Icon =
            option.value === 0 ? Globe : option.value === 20 ? Users : Lock;

          const selected = privacy === option.value;

          return (
            <label
              key={option.value}
              className={`
                                flex items-center gap-3
                                p-3 rounded-lg border
                                cursor-pointer transition-colors
                                ${
                                  selected
                                    ? "border-roxo bg-roxo/10"
                                    : "border-white/10 hover:bg-white/5"
                                }
                            `}
            >
              <input
                type="radio"
                name="privacy"
                checked={selected}
                onChange={() => setPrivacy(option.value)}
                className="accent-purple-500"
              />

              <Icon size={22} className="text-purple-400" />

              <div>
                <p className="text-sm font-medium">{option.label}</p>

                <p className="text-xs text-zinc-400">{option.description}</p>
              </div>
            </label>
          );
        })}
      </fieldset>

      {/* Jogos iniciais de uma nova lista */}
      {!isEditing && !warning && (
        <GameSelector
          selectedGames={selectedGames}
          setSelectedGames={setSelectedGames}
        />
      )}

      {basicList && (
        <p className="text-zinc-400 text-xs leading-relaxed">
          Os jogos desta lista são gerenciados através das suas avaliações. Você
          pode alterar somente sua visibilidade.
        </p>
      )}

      {formError && (
        <p role="alert" className="text-red-400 text-sm">
          {formError}
        </p>
      )}

      {warning && (
        <p role="status" className="text-yellow-400 text-sm">
          {warning}
        </p>
      )}

      {/* Botões */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="
                        px-4 py-2 text-zinc-400
                        hover:text-white transition-colors
                    "
        >
          {warning ? "Fechar" : "Cancelar"}
        </button>

        {!warning && (
          <button
            type="submit"
            disabled={isPending}
            className="
                            px-5 py-2 rounded-lg
                            bg-roxo hover:brightness-110
                            text-white font-medium
                            transition-all
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                        "
          >
            {isPending
              ? "Salvando..."
              : isEditing
                ? "Salvar alterações"
                : "Criar lista"}
          </button>
        )}
      </div>
    </form>
  );
}

function GameSelector({ selectedGames, setSelectedGames }) {
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search.trim());

  const { data, isLoading, isError, error } = useGames({
    search: debouncedSearch,
    pageSize: 6,
  });

  const games = data?.games ?? [];

  function handleAddGame(game) {
    setSelectedGames((prev) => {
      const alreadyAdded = prev.some((item) => item.game_id === game.game_id);

      if (alreadyAdded) return prev;

      return [...prev, game];
    });
  }

  function handleRemoveGame(gameId) {
    setSelectedGames((prev) => prev.filter((game) => game.game_id !== gameId));
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-white/70 text-sm">Adicionar jogos</h3>

      <div
        className="
                flex items-center gap-2
                border border-white/10 rounded-lg
                bg-black/20 px-3 py-2
            "
      >
        <Search size={18} className="text-zinc-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar jogos..."
          aria-label="Buscar jogos"
          className="
                        bg-transparent outline-none
                        w-full text-sm
                    "
        />
      </div>

      {search.trim() && (
        <div className="flex flex-col gap-2">
          {isLoading && (
            <p className="text-zinc-400 text-sm">Buscando jogos...</p>
          )}

          {isError && (
            <p className="text-red-400 text-sm">{getErrorMessage(error)}</p>
          )}

          {!isLoading &&
            !isError &&
            search.trim() === debouncedSearch &&
            games.map((game) => {
              const alreadyAdded = selectedGames.some(
                (item) => item.game_id === game.game_id,
              );

              return (
                <button
                  type="button"
                  key={game.game_id}
                  disabled={alreadyAdded}
                  onClick={() => handleAddGame(game)}
                  className="
                                        flex items-center gap-3
                                        rounded-lg p-2 text-left
                                        hover:bg-white/5
                                        disabled:opacity-40
                                        transition-colors
                                    "
                >
                  <GamePicture game={game} />

                  <span
                    className="
                                        flex-1 text-sm truncate
                                    "
                  >
                    {game.title}
                  </span>

                  {alreadyAdded ? (
                    <span
                      className="
                                            text-xs text-zinc-400
                                        "
                    >
                      Adicionado
                    </span>
                  ) : (
                    <Plus size={18} className="text-purple-400" />
                  )}
                </button>
              );
            })}
        </div>
      )}

      {/* Jogos selecionados */}
      <div className="border-t border-white/10 pt-4">
        <h4 className="text-sm text-white/70 mb-3">
          Jogos adicionados ({selectedGames.length})
        </h4>

        {selectedGames.length === 0 ? (
          <p className="text-zinc-500 text-sm">Nenhum jogo selecionado.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {selectedGames.map((game) => (
              <div key={game.game_id} className="flex items-center gap-3">
                <GamePicture game={game} />

                <span
                  className="
                                    text-sm flex-1 truncate
                                "
                >
                  {game.title}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemoveGame(game.game_id)}
                  aria-label={`Remover ${game.title}`}
                  className="
                                        text-zinc-400
                                        hover:text-red-400
                                    "
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GamePicture({ game }) {
  return (
    <div
      className="
            w-20 aspect-video shrink-0 rounded-md
            overflow-hidden bg-zinc-800
            flex items-center justify-center
        "
    >
      {game.picture ? (
        <img
          src={game.picture}
          alt={game.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <Gamepad2 size={22} className="text-zinc-500" />
      )}
    </div>
  );
}
