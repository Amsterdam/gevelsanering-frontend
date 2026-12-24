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

/**
 * Without the `signal` of TanStack Query: that cancels requests when a component
 * unmounts, which StrictMode does on every mount during development.
 */
async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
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
    queryFn: () => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      if (parameters.naam) search.set("naam", parameters.naam)

      return fetchApi<ProjectList>(`saneringsprojecten/?${search}`)
    },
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
    zoek: searchTerm,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  } satisfies ProjectAddressParameters

  return useQuery({
    queryKey: ["saneringsprojecten", id, "adressen", parameters],
    queryFn: () => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      if (parameters.zoek) search.set("zoek", parameters.zoek)
      return fetchApi<ProjectAddressList>(
        `saneringsprojecten/${id}/adressen/?${search}`,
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
    queryFn: () => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      return fetchApi<UitvoeringsProjectList>(
        `saneringsprojecten/${id}/uitvoeringsprojecten/?${search}`,
      )
    },
    placeholderData: keepPreviousData,
  })
}

export function useUitvoeringsProject(id: number) {
  return useQuery({
    queryKey: ["uitvoeringsprojecten", id],
    queryFn: () => fetchApi<UitvoeringsProject>(`uitvoeringsprojecten/${id}/`),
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
    queryFn: () => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      return fetchApi<UitvoeringsAdresList>(
        `uitvoeringsprojecten/${id}/adressen/?${search}`,
      )
    },
  })
}
