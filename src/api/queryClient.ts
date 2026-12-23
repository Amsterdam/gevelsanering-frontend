import { QueryClient } from "@tanstack/react-query"

/** The same settings as zaken-frontend. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // An error shows at once; the page has a button to try again.
      retry: false,
      refetchOnWindowFocus: false,
      // After a mutation, update or invalidate what it changed.
      staleTime: 300_000,
    },
  },
})
