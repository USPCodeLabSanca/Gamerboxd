import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { getGames, getGame, getAllGames, getFilteredCatalog } from '../services/gameService';

export function useGames({ search = "", page = 1, pageSize = 20, detail = false, enabled = true } = {}) {
    return useQuery({
        queryKey: ['games', { search, page, pageSize, detail }],
        queryFn: ({ signal }) => getGames({ search, page, pageSize, detail, signal }),
        staleTime: 300_000,
        enabled,
        retry: false,
        placeholderData: keepPreviousData, 
    })
}

export function useGame(gameId) {
    return useQuery({
        queryKey: ['game', gameId],
        queryFn: () => getGame(gameId),
        enabled: !!gameId,
        retry: false,
    })
}

export function useAllGames({ search = "", detail = true } = {}) {
    return useQuery({
        queryKey: ['games', 'all', { search, detail }],
        queryFn: ({ signal }) => getAllGames({ search, detail, signal }),
        retry: false,
        staleTime: 60_000,
    })
}

export function useFilteredCatalog({ search, page, pageSize, sort, decade }) {
    return useQuery({
        queryKey: ["games", "catalog", { search, page, pageSize, sort, decade }],
        queryFn: ({ signal }) => getFilteredCatalog({ search, page, pageSize, sort, decade, signal }),
        placeholderData: keepPreviousData,
        staleTime: 60_000,
    });
}
