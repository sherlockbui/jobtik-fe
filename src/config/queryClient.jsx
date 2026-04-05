import { QueryClient } from '@tanstack/react-query'

// Create a query client with default options
// Note: onError handlers removed because notification static methods
// cannot consume context. Errors should be handled in individual queries/mutations
// using App.useApp().notification from within components
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: false,
      staleTime: 1 * 60 * 1000,
      cacheTime: 5 * 60 * 1000
    },
    mutations: {
      retry: 0
    }
  }
})
