import { Column, Heading } from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsprojectAdressen } from "@/api/hooks"
import { AddressFilters } from "@/components/addresses/AddressFilters"
import { addressColumns } from "@/components/addresses/addressColumns"
import { PaginatedTable } from "@/components/PaginatedTable/PaginatedTable"
import { useListParams } from "@/hooks/useListParams"

type ProjectAddress = components["schemas"]["SaneringsAdres"]

const columns = [
  ...addressColumns((address: ProjectAddress) => address.adres),
  {
    key: "status",
    title: "Status",
    render: (address: ProjectAddress) => address.status,
  },
]

export function ProjectAddresses({ projectId }: { projectId: number }) {
  const { page, pageSize, getFilter, pageLink } = useListParams()
  const search = getFilter("zoekterm")
  const query = useSaneringsprojectAdressen(projectId, page, pageSize, search)

  return (
    <Column gap="large">
      <Heading level={2}>
        {query.data ? `Adressen (${query.data.count})` : "Adressen"}
      </Heading>
      <AddressFilters />
      <PaginatedTable
        name="Adressen"
        query={query}
        page={page}
        pageSize={pageSize}
        pageLink={pageLink}
        columns={columns}
        emptyPlaceholder={
          search
            ? "Geen adressen gevonden met deze filters."
            : "Geen adressen gevonden in dit project."
        }
      />
    </Column>
  )
}
