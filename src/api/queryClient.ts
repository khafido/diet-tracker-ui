import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query'
import { ApiError } from './client'
import { logout } from '../store/authStore'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        logout()
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        logout()
      }
    },
  }),
})
