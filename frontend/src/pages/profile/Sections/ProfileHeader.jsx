import { getAvatarUrl, getBannerUrl } from "../../../utils/profileImages";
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
  const [bioExpanded, setBioExpanded] = useState(false);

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
      onSuccess: () => setBlockMenuIsOpen(false),
    });
  }

  const banner =
    getBannerUrl(user.banner) ||
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80";
  const avatar = getAvatarUrl(user.pfp);

  return (
    <div className="flex w-full min-w-0 max-w-7xl flex-col items-center justify-center">
      {/* Banner: compacto no mobile, com informações sobrepostas no desktop. */}
      <div className="relative isolate flex w-full min-w-0 flex-col justify-end rounded-xl bg-dark-card shadow-lg lg:min-h-96">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-44 rounded-xl bg-cover bg-center sm:h-56 lg:h-full"
          style={{ backgroundImage: `url(${banner})` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 rounded-xl bg-linear-to-t from-dark-card via-transparent to-transparent sm:h-56 lg:h-full lg:from-black/60"
        />

        {/* Informações em fluxo normal para acomodar nomes longos e mensagens. */}
        <div className="relative flex w-full min-w-0 flex-col items-center gap-4 px-3 pt-32 pb-4 sm:px-6 sm:pt-44 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pt-64">
          <div className="flex w-full min-w-0 flex-col items-center gap-3 rounded-2xl px-3 py-3 lg:w-auto lg:flex-row lg:gap-5 lg:rounded-full lg:bg-black/60 lg:px-12 lg:py-2">
            {/* Avatar */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#2c2c2c] bg-[#4a4d5a] shadow-lg sm:h-24 sm:w-24">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-12 w-12 text-gray-400" />
              )}
            </div>

            {/* Username e ações */}
            <div className="flex w-full min-w-0 flex-col items-center gap-2 text-center lg:w-auto lg:items-start lg:text-left">
              <h1 className="max-w-full text-xl font-bold tracking-wide text-white [overflow-wrap:anywhere] sm:text-2xl">
                @{user.username}
              </h1>

              {dono && (
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="min-h-10 cursor-pointer rounded-full bg-roxo px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-roxo/80"
                >
                  editar perfil
                </button>
              )}

              {!dono && (
                <div className="flex max-w-full flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <button
                    type="button"
                    onClick={handleFollowToggle}
                    disabled={
                      isPending ||
                      blockMutation.isPending ||
                      blockMutation.isSuccess
                    }
                    className="min-h-10 rounded-full bg-roxo px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-roxo/80 disabled:opacity-50"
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
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 hover:bg-black/60 disabled:opacity-50"
                    >
                      <Ellipsis size={20} />
                    </button>

                    {blockMenuIsOpen && (
                      <div className="absolute right-0 bottom-full z-30 mb-2 w-44 rounded-lg border border-gray-700 bg-cinza p-1 shadow-xl lg:left-0 lg:right-auto">
                        <button
                          type="button"
                          onClick={handleBlock}
                          disabled={blockMutation.isPending}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-400 transition-colors hover:bg-white/10"
                        >
                          <Ban size={16} className="shrink-0" />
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
                <p
                  role="alert"
                  className="max-w-full text-xs text-red-400 [overflow-wrap:anywhere]"
                >
                  {getErrorMessage(blockMutation.error)}
                </p>
              )}
              {blockMutation.isSuccess && (
                <p role="status" className="text-xs text-green-400">
                  Usuário bloqueado.
                </p>
              )}
            </div>
          </div>

          {/* Estatísticas: linha separada no celular. */}
          <div className="flex w-full items-center justify-evenly gap-2 rounded-xl bg-black/60 px-3 py-2 sm:gap-4 sm:px-6 lg:w-auto lg:shrink-0 lg:gap-6 lg:rounded-full">
            {stats.map((stat, index) => (
              <React.Fragment key={stat.label}>
                <button
                  type="button"
                  onClick={() => setConnectionsModal(stat.type)}
                  className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-lg px-2 py-2 transition-colors hover:bg-cinza/20 sm:px-4 lg:flex-none"
                >
                  <span className="font-bold text-base leading-tight text-white transition-colors group-hover:text-roxo">
                    {stat.value}
                  </span>
                  <span className="text-xs text-gray-200 transition-colors group-hover:text-white sm:text-sm lg:text-lg">
                    {stat.label}
                  </span>
                </button>
                {index < stats.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="h-8 w-px shrink-0 bg-gray-500"
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {(user.bio || dono) && (
        <div className="mt-4 w-full min-w-0 rounded-lg bg-cinza/30 px-4 py-4 sm:px-6">
          <h2 className="mb-2 text-sm font-semibold text-gray-400">
            Sobre mim
          </h2>

          <p
            className={`
        whitespace-pre-wrap text-sm leading-relaxed
        text-white [overflow-wrap:anywhere]
        ${bioExpanded ? "line-clamp-none" : "line-clamp-3"}
    `}
          >
            {user.bio || "Você ainda não adicionou uma biografia."}
          </p>

          {user.bio && (
            <button
              type="button"
              onClick={() => setBioExpanded((prev) => !prev)}
              aria-expanded={bioExpanded}
              className="mt-2 text-xs font-medium text-roxo hover:underline cursor-pointer"
            >
              {bioExpanded ? "Ver menos" : "Ver mais"}
            </button>
          )}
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
