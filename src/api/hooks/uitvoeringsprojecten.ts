import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type { operations } from "@/__generated__/apiSchema"
import { fetchApi } from "@/api/fetchApi"
import { stringifyQueryParams, toPageParams } from "@/api/utils/queryParams"
import { PROJECTS_PAGE_SIZE } from "@/config/pagination"

type UitvoeringsProject =
  operations["uitvoeringsprojecten_retrieve"]["responses"][200]["content"]["application/json"]
type UitvoeringsAdresList =
  operations["uitvoeringsprojecten_adressen_list"]["responses"][200]["content"]["application/json"]
type UitvoeringsAdresParameters = NonNullable<
  operations["uitvoeringsprojecten_adressen_list"]["parameters"]["query"]
>

export function useUitvoeringsProject(id: number) {
  return useQuery({
    queryKey: ["uitvoeringsprojecten", id],
    queryFn: () => fetchApi<UitvoeringsProject>(`uitvoeringsprojecten/${id}/`),
  })
}

export function useUitvoeringsProjectAdressen(id: number, page: number) {
  const parameters = toPageParams(
    page,
    PROJECTS_PAGE_SIZE,
  ) satisfies UitvoeringsAdresParameters

  return useQuery({
    queryKey: ["uitvoeringsprojecten", id, "adressen", parameters],
    queryFn: () =>
      fetchApi<UitvoeringsAdresList>(
        `uitvoeringsprojecten/${id}/adressen/?${stringifyQueryParams(parameters)}`,
      ),
    placeholderData: keepPreviousData,
  })
}
