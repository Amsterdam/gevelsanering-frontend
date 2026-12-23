import { useSearchParams } from "react-router"

// The same choices as the overviews of zaken-frontend.
const PAGE_SIZES = [10, 25, 100]
const DEFAULT_PAGE_SIZE = 25

export const pageSizeOptions = PAGE_SIZES.map((size) => ({
  value: String(size),
  label: String(size),
}))

/**
 * The page, the page size and the filters of a list, in the URL. Another list
 * on the same page has a `pageParam` of its own.
 */
export function useListParams(pageParam = "pagina") {
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedPage = Number(searchParams.get(pageParam) ?? 1)
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const requestedPageSize = Number(searchParams.get("perPagina"))
  const pageSize = PAGE_SIZES.includes(requestedPageSize)
    ? requestedPageSize
    : DEFAULT_PAGE_SIZE

  /** Changes filters in the URL (empty: removes it) and goes back to page 1. */
  const setFilters = (filters: Record<string, string>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(filters).forEach(([param, value]) => {
      if (value) next.set(param, value)
      else next.delete(param)
    })
    next.delete(pageParam)
    // A filter is no step in the history: "back" leaves the list.
    setSearchParams(next, { replace: true })
  }

  const setPageSize = (value: string) =>
    setFilters({ perPagina: value === String(DEFAULT_PAGE_SIZE) ? "" : value })

  const pageLink = (targetPage: number) => {
    const next = new URLSearchParams(searchParams)
    next.set(pageParam, String(targetPage))
    return `?${next}`
  }

  return {
    page,
    pageSize,
    getFilter: (param: string) => searchParams.get(param) ?? "",
    setFilters,
    setPageSize,
    pageLink,
  }
}
