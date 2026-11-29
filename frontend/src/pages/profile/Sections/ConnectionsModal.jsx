import { useState } from "react";
import Modal from "../../../components/ui/Modal";

import {
    X,
    Search,
    Users,
    ArrowDownUp,
    ChevronDown
} from "lucide-react";

import {
    useGetFollowers,
    useGetFollowings
} from "../../../hooks/useUsers";

import { useDebounce } from "../../../hooks/useDebounce";
import { getErrorMessage } from "../../../api/errors";

import ConnectionUserRow from "../Components/ConnectionUserRow";

export default function ConnectionsModal({
    userId,
    username,
    initialTab = "followers",
    onClose
}) {

    const [activeTab, setActiveTab] = useState(initialTab);
    const [search, setSearch] = useState("");
    const [order, setOrder] = useState("");

    const debouncedSearch = useDebounce(search);

    const isFollowers = activeTab === "followers";

    const filters = {
        pageSize: 10,
        search: debouncedSearch.trim() || null,
        order: order || null
    };

    // Habilita apenas a consulta da aba selecionada.
    const followersQuery = useGetFollowers(
        isFollowers ? userId : undefined,
        filters
    );

    const followingsQuery = useGetFollowings(
        !isFollowers ? userId : undefined,
        filters
    );

    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = isFollowers ? followersQuery : followingsQuery;

    const users = data?.pages.flatMap(
        page => page.content
    ) ?? [];

    const total = data?.pages[0]?.total ?? 0;

    return (
        <Modal labelledBy="connections-title" onClose={onClose} closeOnBackdrop className="max-w-lg h-[75dvh] max-h-175 flex flex-col !overflow-hidden">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between
                                p-5 border-b border-white/10">

                    <div>

                        <h2
                            id="connections-title"
                            className="section-title"
                        >
                            Conexões
                        </h2>

                        <p className="text-sm text-gray-400">
                            @{username}
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar modal"
                        className="p-2 rounded-full hover:bg-white/10
                                   text-gray-400 hover:text-white
                                   transition-colors"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Abas */}
                <div className="flex border-b border-white/10">

                    <button
                        type="button"
                        onClick={() => setActiveTab("followers")}
                        aria-pressed={isFollowers}
                        className={`flex-1 py-4 text-sm font-semibold
                                    border-b-2 transition-colors ${
                            isFollowers
                                ? "border-roxo text-roxo"
                                : "border-transparent text-gray-400 hover:text-white"
                        }`}
                    >
                        Seguidores
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("followings")}
                        aria-pressed={!isFollowers}
                        className={`flex-1 py-4 text-sm font-semibold
                                    border-b-2 transition-colors ${
                            !isFollowers
                                ? "border-roxo text-roxo"
                                : "border-transparent text-gray-400 hover:text-white"
                        }`}
                    >
                        Seguindo
                    </button>

                </div>

                {/* Pesquisa e ordenação */}
                <div className="p-5 flex flex-col gap-3">

                    <div className="flex items-center gap-2
                                    bg-black/30 border border-gray-600
                                    rounded-lg px-3 py-2
                                    focus-within:border-roxo">

                        <Search size={18} className="text-gray-400" />

                        <input
                            type="text"
                            data-modal-autofocus
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                            placeholder="Buscar por username..."
                            className="w-full bg-transparent
                                       outline-none text-sm"
                        />

                        {search && (
                            <button
                                type="button"
                                aria-label="Limpar pesquisa"
                                onClick={() => setSearch("")}
                            >
                                <X size={16} className="text-gray-400" />
                            </button>
                        )}

                    </div>

                    <div className="flex items-center justify-between">

                        <span className="text-xs text-gray-400">
                            {data ? `${total} usuários` : ""}
                        </span>

                        <div className="flex items-center gap-2">

                            <ArrowDownUp
                                size={16}
                                className="text-gray-400"
                            />

                            <select
                                value={order}
                                onChange={event =>
                                    setOrder(event.target.value)
                                }
                                aria-label="Ordenar usuários"
                                className="bg-cinza border border-gray-600
                                           rounded-lg px-2 py-2 text-xs
                                           outline-none focus:border-roxo"
                            >

                                <option value="">
                                    Ordenação padrão
                                </option>

                                <option value="username">
                                    Nome (A - Z)
                                </option>

                                <option value="!username">
                                    Nome (Z - A)
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

                {/* Lista com scroll personalizado */}
                <div className="flex-1 min-h-0 overflow-y-auto
                                custom-scrollbar px-5 pb-5">

                    {isLoading ? (

                        <div className="flex flex-col gap-4 py-3">

                            {Array.from({ length: 5 }, (_, index) => (

                                <div
                                    key={index}
                                    className="flex items-center gap-3
                                               animate-pulse"
                                >

                                    <div className="w-12 h-12 rounded-full bg-white/10" />

                                    <div className="h-4 w-32 rounded bg-white/10" />

                                    <div className="ml-auto h-8 w-20 rounded-full bg-white/10" />

                                </div>

                            ))}

                        </div>

                    ) : isError && !data ? (

                        <p className="text-sm text-red-400
                                      text-center py-10">
                            {getErrorMessage(error)}
                        </p>

                    ) : users.length === 0 ? (

                        <div className="flex flex-col items-center
                                        justify-center gap-3 py-12
                                        text-gray-400">

                            <Users size={44} />

                            <p className="text-sm text-center">

                                {debouncedSearch
                                    ? "Nenhum usuário encontrado."
                                    : isFollowers
                                        ? "Nenhum seguidor ainda."
                                        : "Não está seguindo ninguém."}

                            </p>

                        </div>

                    ) : (

                        users.map(user => (

                            <ConnectionUserRow
                                key={user.user_id}
                                user={user}
                                onClose={onClose}
                            />

                        ))

                    )}

                    {isError && data && (
                        <p className="text-red-400 text-sm text-center mt-4">
                            {getErrorMessage(error)}
                        </p>
                    )}

                    {/* Paginação */}
                    {hasNextPage && (

                        <div className="flex justify-center mt-5">

                            <button
                                type="button"
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="btn-primary"
                            >

                                {isFetchingNextPage
                                    ? "Carregando..."
                                    : "Carregar mais"}

                                <ChevronDown size={16} />

                            </button>

                        </div>

                    )}

                </div>

        </Modal>
    );
}