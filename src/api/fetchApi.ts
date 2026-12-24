import { ApiError } from "./ApiError"

type Options = {
  method?: "GET" | "POST" | "PATCH"
  /** Sent as JSON. */
  data?: unknown
}

/**
 * Without the `signal` of TanStack Query: that cancels requests when a component
 * unmounts, which StrictMode does on every mount during development.
 */
export async function fetchApi<T>(
  path: string,
  { method = "GET", data }: Options = {},
): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(data !== undefined && { "Content-Type": "application/json" }),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response.json()
}
