import { useQuery } from "@tanstack/react-query"
import type { operations } from "@/__generated__/apiSchema"

type ListOperation = operations["saneringsprojecten_list"]
type ListParameters = NonNullable<ListOperation["parameters"]["query"]>
type ProjectList =
  ListOperation["responses"][200]["content"]["application/json"]

export const PROJECTS_PAGE_SIZE = 20

export function useSaneringsprojecten(naam: string, pagina: number) {
  const parameters = {
    naam,
    limit: PROJECTS_PAGE_SIZE,
    offset: (pagina - 1) * PROJECTS_PAGE_SIZE,
  } satisfies ListParameters

  return useQuery({
    queryKey: ["saneringsprojecten", parameters],
    queryFn: async ({ signal }): Promise<ProjectList> => {
      const search = new URLSearchParams({
        limit: String(parameters.limit),
        offset: String(parameters.offset),
      })
      if (parameters.naam) search.set("naam", parameters.naam)

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}saneringsprojecten/?${search}`,
        {
          signal,
          headers: { Accept: "application/json" },
        },
      )
      if (!response.ok) {
        throw new Error(
          `Saneringsprojecten ophalen mislukt (${response.status}).`,
        )
      }

      return response.json()
    },
  })
}
