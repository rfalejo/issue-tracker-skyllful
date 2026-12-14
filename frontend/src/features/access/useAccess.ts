import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError, unwrap } from '../../api/client'

export const accessKeys = { session: ['access', 'session'] as const }

/** Whether the hosted version asks for the access token, and whether this browser has signed in. */
export function useAccessSession() {
  return useQuery({
    queryKey: accessKeys.session,
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/access/session', { signal })),
    staleTime: Infinity,
    retry: false,
  })
}

/** Sends the token; on success the API sets an HttpOnly cookie and every query reloads. */
export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (token: string) => {
      const { response, error } = await api.POST('/api/access/login', { body: { token } })
      if (!response.ok) throw new ApiError(response.status, error)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
