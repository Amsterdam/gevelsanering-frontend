import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import type { components, operations } from "@/__generated__/apiSchema"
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

export function useUpdateUitvoeringsproject(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (
      data: components["schemas"]["PatchedUpdateUitvoeringsProject"],
    ) =>
      fetchApi<UitvoeringsProject>(`uitvoeringsprojecten/${id}/`, {
        method: "PATCH",
        data,
      }),
    onSuccess: (project) => {
      queryClient.setQueryData(["uitvoeringsprojecten", id], project)
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["uitvoeringsprojecten", id, "adressen"],
        }),
        // The list it is in, which shows the name and the number of addresses.
        queryClient.invalidateQueries({
          queryKey: [
            "saneringsprojecten",
            project.saneringsproject,
            "uitvoeringsprojecten",
          ],
        }),
      ])
    },
  })
}
