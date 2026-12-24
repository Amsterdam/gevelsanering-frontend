import { ApiError } from "./ApiError"

/**
 * Without the `signal` of TanStack Query: that cancels requests when a component
 * unmounts, which StrictMode does on every mount during development.
 */
export async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    headers: { Accept: "application/json" },
  })
  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response.json()
}
