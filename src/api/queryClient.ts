import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"
import { mapApiErrorToToast } from "@/api/utils/mapApiErrorToToast"
import { showToastOutsideReact } from "@/components/toasts/toastBridge"

/**
 * An error of the API gives a toast. A query or mutation whose error is already
 * shown on the page opts out with `meta: { globalErrorToast: false }`, so you
 * do not see the same failure twice.
 */
declare module "@tanstack/react-query" {
  // Module augmentation only works with an interface.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Register {
    queryMeta: { globalErrorToast?: boolean }
    mutationMeta: { globalErrorToast?: boolean }
  }
}

// How long a toast stays: the same error is not shown again in that time.
const TIME_SAME_ERROR = 4000
let lastError = { title: "", time: 0 }

/**
 * Shows an error of the API as a toast. Several requests that fail at once
 * give one toast.
 */
export const showApiErrorToast = (error: unknown) => {
  const toast = mapApiErrorToToast(error)
  const now = Date.now()
  if (toast.title === lastError.title && now - lastError.time < TIME_SAME_ERROR)
    return
  lastError = { title: toast.title, time: now }
  showToastOutsideReact(toast)
}

/** The same settings as zaken-frontend. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // An error shows at once.
      retry: false,
      refetchOnWindowFocus: false,
      // After a mutation, update or invalidate what it changed.
      staleTime: 300_000,
    },
  },
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.meta?.globalErrorToast === false) return
      showApiErrorToast(error)
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.globalErrorToast === false) return
      showApiErrorToast(error)
    },
  }),
})
