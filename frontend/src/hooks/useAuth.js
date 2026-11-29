import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMe, login, logout } from '../services/authService';
import { register } from '../services/userService';

// Cancel and remove session-dependent data before switching identities.
async function clearSessionQueries(client) {
    const predicate = query => !['games', 'game', 'me'].includes(query.queryKey[0]);
    await client.cancelQueries({ predicate });
    client.removeQueries({ predicate });
    await client.cancelQueries({ queryKey: ['me'] });
}

async function refreshSession(client) {
    await clearSessionQueries(client);
    client.resetQueries({ queryKey: ['me'] });
    await client.fetchQuery({ queryKey: ['me'], queryFn: getMe, staleTime: 0 });
}

export function useMe() {
    return useQuery({
        queryKey: ['me'],
        queryFn: getMe,
        retry: false,
        staleTime: 60_000,
    })
}

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({emailOrUsername, password}) => login(emailOrUsername, password),
        onSuccess: () => refreshSession(queryClient)
    });
}

export function useRegister() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({username, email, password}) => register(username, email, password),
        onSuccess: () => refreshSession(queryClient)
    });
}

export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => logout(),
        onSuccess: async () => {
            await clearSessionQueries(queryClient);
            queryClient.setQueryData(['me'], null);
        }
    });
}
