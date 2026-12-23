import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type { operations } from "@/__generated__/apiSchema"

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
type UitvoeringsProject =
  operations["uitvoeringsprojecten_retrieve"]["responses"][200]["content"]["application/json"]
type UitvoeringsAdresList =
  operations["uitvoeringsprojecten_adressen_list"]["responses"][200]["content"]["application/json"]

export const PROJECTS_PAGE_SIZE = 20

async function fetchApi<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    signal,
    headers: { Accept: "application/json" },
  })
  if (!response.ok) {
    throw new Error(`Gegevens ophalen mislukt (${response.status}).`)
  }

  return response.json()
}

export function useSaneringsprojecten(
  name: string,
  page: number,
  pageSize: number,
) {
  const parameters = {
    naam: name,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  } satisfies ListParameters

  return useQuery({
    queryKey: ["saneringsprojecten", parameters],
    queryFn: ({ signal }) => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      if (parameters.naam) search.set("naam", parameters.naam)

      return fetchApi<ProjectList>(`saneringsprojecten/?${search}`, signal)
    },
    // The count and the pagination stay while the next page or filter loads.
    placeholderData: keepPreviousData,
  })
}

export function useSaneringsproject(id: number) {
  return useQuery({
    queryKey: ["saneringsprojecten", id],
    queryFn: ({ signal }) =>
      fetchApi<Project>(`saneringsprojecten/${id}/`, signal),
  })
}

export function useSaneringsprojectAdressen(
  id: number,
  page: number,
  pageSize: number,
  filters: Pick<ProjectAddressParameters, "zoek" | "status">,
) {
  const parameters = {
    ...filters,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  } satisfies ProjectAddressParameters

  return useQuery({
    queryKey: ["saneringsprojecten", id, "adressen", parameters],
    queryFn: ({ signal }) => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      if (parameters.zoek) search.set("zoek", parameters.zoek)
      if (parameters.status) search.set("status", parameters.status)
      return fetchApi<ProjectAddressList>(
        `saneringsprojecten/${id}/adressen/?${search}`,
        signal,
      )
    },
    placeholderData: keepPreviousData,
  })
}

export function useSaneringsprojectUitvoeringsprojecten(
  id: number,
  page: number,
) {
  const parameters = {
    limit: PROJECTS_PAGE_SIZE,
    offset: (page - 1) * PROJECTS_PAGE_SIZE,
  } satisfies NonNullable<
    operations["saneringsprojecten_uitvoeringsprojecten_list"]["parameters"]["query"]
  >

  return useQuery({
    queryKey: ["saneringsprojecten", id, "uitvoeringsprojecten", parameters],
    queryFn: ({ signal }) => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      return fetchApi<UitvoeringsProjectList>(
        `saneringsprojecten/${id}/uitvoeringsprojecten/?${search}`,
        signal,
      )
    },
    placeholderData: keepPreviousData,
  })
}

export function useUitvoeringsProject(id: number) {
  return useQuery({
    queryKey: ["uitvoeringsprojecten", id],
    queryFn: ({ signal }) =>
      fetchApi<UitvoeringsProject>(`uitvoeringsprojecten/${id}/`, signal),
  })
}

export function useUitvoeringsProjectAdressen(id: number, pagina: number) {
  const parameters = {
    limit: PROJECTS_PAGE_SIZE,
    offset: (pagina - 1) * PROJECTS_PAGE_SIZE,
  } satisfies NonNullable<
    operations["uitvoeringsprojecten_adressen_list"]["parameters"]["query"]
  >

  return useQuery({
    queryKey: ["uitvoeringsprojecten", id, "adressen", parameters],
    queryFn: ({ signal }) => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      return fetchApi<UitvoeringsAdresList>(
        `uitvoeringsprojecten/${id}/adressen/?${search}`,
        signal,
      )
    },
  })
}
