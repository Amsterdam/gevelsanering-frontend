/** The parameters of the API for a page of a list. */
export const toPageParams = (page: number, pageSize: number) => ({
  limit: pageSize,
  offset: (page - 1) * pageSize,
})

/** The parameters as they go in the URL, without the empty ones. */
export const stringifyQueryParams = (
  params: Record<string, string | number | undefined>,
) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== "") search.set(name, String(value))
  })
  return search.toString()
}
