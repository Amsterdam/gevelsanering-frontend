import { Column, Heading } from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { useUitvoeringsProjectAdressen } from "@/api/hooks"
import { addressColumns } from "@/components/addresses/addressColumns"
import { PaginatedTable } from "@/components/PaginatedTable/PaginatedTable"
import { PROJECTS_PAGE_SIZE } from "@/config/pagination"
import { useListParams } from "@/hooks/useListParams"

type UitvoeringsAdres = components["schemas"]["UitvoeringsAdres"]

const columns = [
  ...addressColumns((adres: UitvoeringsAdres) => adres.sanerings_adres.adres),
  {
    key: "status",
    title: "Status",
    render: (adres: UitvoeringsAdres) => adres.status,
  },
]

export function UitvoeringsAdresList({ projectId }: { projectId: number }) {
  const { page, pageLink } = useListParams()
  const query = useUitvoeringsProjectAdressen(projectId, page)

  return (
    <Column gap="large">
      <Heading level={2}>
        {query.data
          ? `Uitvoeringsadressen (${query.data.count})`
          : "Uitvoeringsadressen"}
      </Heading>
      <PaginatedTable
        name="Uitvoeringsadressen"
        query={query}
        page={page}
        pageSize={PROJECTS_PAGE_SIZE}
        pageLink={pageLink}
        columns={columns}
        emptyPlaceholder="Geen uitvoeringsadressen gevonden in dit uitvoeringsproject."
      />
    </Column>
  )
}
