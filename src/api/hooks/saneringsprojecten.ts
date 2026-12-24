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

type ListOperation = operations["saneringsprojecten_list"]
type ListParameters = NonNullable<ListOperation["parameters"]["query"]>
type ProjectList =
  ListOperation["responses"][200]["content"]["application/json"]
type Project =
  operations["saneringsprojecten_retrieve"]["responses"][200]["content"]["application/json"]
type ProjectAddressList =
  operations["saneringsprojecten_adressen_list"]["responses"][200]["content"]["application/json"]
type ProjectAddressParameters = NonNullable<
  operations["saneringsprojecten_adressen_list"]["parameters"]["query"]
>
type UitvoeringsProjectList =
  operations["saneringsprojecten_uitvoeringsprojecten_list"]["responses"][200]["content"]["application/json"]
type UitvoeringsProjectParameters = NonNullable<
  operations["saneringsprojecten_uitvoeringsprojecten_list"]["parameters"]["query"]
>

export function useSaneringsprojecten(
  name: string,
  page: number,
  pageSize: number,
) {
  const parameters = {
    ...toPageParams(page, pageSize),
    naam: name,
  } satisfies ListParameters

  return useQuery({
    queryKey: ["saneringsprojecten", parameters],
    queryFn: () =>
      fetchApi<ProjectList>(
        `saneringsprojecten/?${stringifyQueryParams(parameters)}`,
      ),
    // The count and the pagination stay while the next page or filter loads.
    placeholderData: keepPreviousData,
  })
}

export function useSaneringsproject(id: number) {
  return useQuery({
    queryKey: ["saneringsprojecten", id],
    queryFn: () => fetchApi<Project>(`saneringsprojecten/${id}/`),
  })
}

export function useSaneringsprojectAdressen(
  id: number,
  page: number,
  pageSize: number,
  searchTerm: string,
) {
  const parameters = {
    ...toPageParams(page, pageSize),
    zoek: searchTerm,
  } satisfies ProjectAddressParameters

  return useQuery({
    queryKey: ["saneringsprojecten", id, "adressen", parameters],
    queryFn: () =>
      fetchApi<ProjectAddressList>(
        `saneringsprojecten/${id}/adressen/?${stringifyQueryParams(parameters)}`,
      ),
    placeholderData: keepPreviousData,
  })
}

export function useSaneringsprojectUitvoeringsprojecten(
  id: number,
  page: number,
) {
  const parameters = toPageParams(
    page,
    PROJECTS_PAGE_SIZE,
  ) satisfies UitvoeringsProjectParameters

  return useQuery({
    queryKey: ["saneringsprojecten", id, "uitvoeringsprojecten", parameters],
    queryFn: () =>
      fetchApi<UitvoeringsProjectList>(
        `saneringsprojecten/${id}/uitvoeringsprojecten/?${stringifyQueryParams(parameters)}`,
      ),
    placeholderData: keepPreviousData,
  })
}

type NewUitvoeringsProject = Pick<
  components["schemas"]["UitvoeringsProject"],
  "naam" | "sanerings_adres_ids"
>

export function useCreateUitvoeringsproject(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: NewUitvoeringsProject) =>
      fetchApi<components["schemas"]["UitvoeringsProjectDetail"]>(
        `saneringsprojecten/${id}/uitvoeringsprojecten/`,
        { method: "POST", data },
      ),
    onSuccess: (project) => {
      queryClient.setQueryData(["uitvoeringsprojecten", project.id], project)
      // The lists of uitvoeringsprojecten and their number, not the addresses.
      return queryClient.invalidateQueries({
        queryKey: ["saneringsprojecten"],
        predicate: ({ queryKey }) => queryKey[2] !== "adressen",
      })
    },
  })
}
