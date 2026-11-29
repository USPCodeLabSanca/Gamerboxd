import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { getGames, getGame, getAllGames } from '../services/gameService';

export function useGames({ search = "", page = 1, pageSize = 20, detail = false } = {}) {
    return useQuery({
        queryKey: ['games', { search, page, pageSize, detail }],
        queryFn: ({ signal }) => getGames({ search, page, pageSize, detail, signal }),
        staleTime: 300_000,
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
