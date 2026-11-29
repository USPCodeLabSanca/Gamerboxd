import React, { useState } from "react";
import EditProfileModal from "../Sections/EditProfileModal";
import ConnectionsModal from "./ConnectionsModal";
import { User, Ellipsis, Ban } from "lucide-react";
import { getErrorMessage } from "../../../api/errors";
import {
  useFollowUser,
  useUnfollowUser,
  useBlockUser,
} from "../../../hooks/useUsers";

export default function ProfileHeader({ user }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [blockMenuIsOpen, setBlockMenuIsOpen] = useState(false);
  const [connectionsModal, setConnectionsModal] = useState(null);

  const stats = [
    { label: "Seguidores", value: user.follower_count, type: "followers" },
    { label: "Seguindo", value: user.following_count, type: "followings" },
  ];

  const dono = user.rel === 40;
  const segue = user.rel === 10 || user.rel === 30;

  const followMutation = useFollowUser(user.user_id);
  const unfollowMutation = useUnfollowUser(user.user_id);
  const blockMutation = useBlockUser(user.user_id);
  const isPending = followMutation.isPending || unfollowMutation.isPending;

  function handleFollowToggle() {
    if (segue) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  }

  function handleBlock() {
    const confirmed = window.confirm(
      `Tem certeza de que deseja bloquear o usuário ${user.username}?`,
    );

    if (!confirmed) return;

    blockMutation.mutate(undefined, {
      onSuccess: () => {
        setBlockMenuIsOpen(false);
      },
    });
  }

  return (
    <div className="w-full min-w-0 flex flex-col gap-4">
      {/* 1. Área do Banner e Informações Principais */}
      <div className="surface-card relative w-full min-h-64 sm:min-h-80 flex flex-col justify-end isolate">
        {/* Imagem de Fundo (Placeholder) */}
        <div
          className="absolute inset-0 -z-10 rounded-xl bg-cover bg-center"
          style={user.banner ? { backgroundImage: `url(${user.banner})` } : { backgroundImage: "linear-gradient(135deg, #32275e, #181818 70%)" }}
        />

        <div aria-hidden="true" className="absolute inset-0 -z-10 rounded-xl bg-linear-to-t from-black/95 via-black/45 to-black/10"/>
        {/* Contêiner de Informações (Nome, Avatar e Stats) */}
        <div className="w-full p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-28 sm:pt-36">
          {/* Lado Esquerdo: Avatar, Nome e Botão */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            {/* Avatar Circular */}
            <div className="size-16 sm:size-24 shrink-0 rounded-full bg-dark-card border-4 border-white/15 flex items-center justify-center overflow-hidden">
              {user.pfp ? (
                <img
                  src={user.pfp}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-gray-400" />
              )}
            </div>

            {/* Username e Botão de Editar */}
            <div className="min-w-0 flex flex-col items-start gap-2">
              <h1 className="text-xl sm:text-3xl font-bold text-white wrap-break-word">
                @{user.username}
              </h1>
              {dono && (
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="btn-primary"
                >
                  Editar perfil
                </button>
              )}
              {!dono && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFollowToggle}
                    disabled={
                      isPending ||
                      blockMutation.isPending ||
                      blockMutation.isSuccess
                    }
                    className={segue ? "btn-secondary" : "btn-primary"}
                  >
                    {isPending
                      ? "Carregando..."
                      : segue
                        ? "Deixar de seguir"
                        : "Seguir"}
                  </button>

                  {/* Menu de opções */}
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Opções do perfil"
                      aria-expanded={blockMenuIsOpen}
                      disabled={
                        blockMutation.isPending || blockMutation.isSuccess
                      }
                      onClick={() => setBlockMenuIsOpen((prev) => !prev)}
                      className="btn-secondary"
                    >
                      <Ellipsis size={20} />
                    </button>

                    {blockMenuIsOpen && (
                      <div
                        className="absolute left-0 bottom-full mb-2
                        w-48 bg-dark-card rounded-lg shadow-xl
                        border border-gray-700 z-30 p-1"
                      >
                        <button
                          type="button"
                          onClick={handleBlock}
                          disabled={blockMutation.isPending}
                          className="flex items-center gap-2 w-full px-3 py-2
                       text-sm text-red-400 hover:bg-white/10
                       rounded-lg transition-colors"
                        >
                          <Ban size={16} />

                          {blockMutation.isPending
                            ? "Bloqueando..."
                            : "Bloquear usuário"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {blockMutation.isError && (
                <p className="text-red-400 text-xs">
                  {getErrorMessage(blockMutation.error)}
                </p>
              )}

              {blockMutation.isSuccess && (
                <p className="text-green-400 text-xs">Usuário bloqueado.</p>
              )}
            </div>
          </div>

          {/* Lado Direito: Estatísticas (Listas, Seguidores, Seguindo) */}
          <div
            className="flex shrink-0 items-center gap-2 self-start sm:self-end rounded-xl bg-black/35 border border-white/10 p-1"
          >
            {stats.map((stat, index) => (
              <React.Fragment key={stat.label}>
                <button
                  type="button"
                  onClick={() => setConnectionsModal(stat.type)}
                  className="group flex flex-col items-center
                           cursor-pointer hover:bg-cinza/20 px-4 py-2 rounded-lg transition-colors"
                >
                  <span
                    className="font-bold text-white text-base
                                 leading-tight group-hover:text-roxo
                                 transition-colors"
                  >
                    {stat.value}
                  </span>

                  <span
                    className="text-zinc-300 text-xs
                                 group-hover:text-white
                                 transition-colors"
                  >
                    {stat.label}
                  </span>
                </button>

                {index < stats.length - 1 && (
                  <div className="w-px h-8 bg-gray-500" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      {(user.bio || dono) && (
        <div className="surface-card w-full px-4 sm:px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-400 mb-2">
            Sobre mim
          </h2>

          <p className="text-white text-sm leading-relaxed whitespace-pre-wrap break-words">
            {user.bio || "Você ainda não adicionou uma biografia."}
          </p>
        </div>
      )}

      {isEditModalOpen && (
        <EditProfileModal
          user={user}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}

      {connectionsModal && (
        <ConnectionsModal
          key={`${user.user_id}-${connectionsModal}`}
          userId={user.user_id}
          username={user.username}
          initialTab={connectionsModal}
          onClose={() => setConnectionsModal(null)}
        />
      )}
    </div>
  );
}
