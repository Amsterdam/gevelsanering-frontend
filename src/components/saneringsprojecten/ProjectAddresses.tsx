import { Button, Column, Heading } from "@amsterdam/design-system-react"
import { CloseIcon } from "@amsterdam/design-system-react-icons"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsprojectAdressen } from "@/api/hooks"
import { addressColumns } from "@/components/addresses/addressColumns"
import { SearchFilter } from "@/components/filters/SearchFilter"
import { SelectFilter } from "@/components/filters/SelectFilter"
import filterStyles from "@/components/filters/filters.module.css"
import { PaginatedTable } from "@/components/PaginatedTable/PaginatedTable"
import { pageSizeOptions, useListParams } from "@/hooks/useListParams"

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
  const { page, pageSize, getFilter, setFilters, setPageSize, pageLink } =
    useListParams()
  const search = getFilter("zoekterm")
  const query = useSaneringsprojectAdressen(projectId, page, pageSize, search)

  return (
    <Column gap="large">
      <Heading level={2}>
        {query.data ? `Adressen (${query.data.count})` : "Adressen"}
      </Heading>
      <div className={filterStyles.filters}>
        <SearchFilter
          placeholder="Zoek op straatnaam of postcode"
          value={search}
          onSearch={(value) => setFilters({ zoekterm: value })}
        />
        <SelectFilter
          label="Items per pagina"
          options={pageSizeOptions}
          value={String(pageSize)}
          onChange={setPageSize}
        />
        {search && (
          <Button
            className={filterStyles.alignBottom}
            icon={CloseIcon}
            iconBefore
            onClick={() => setFilters({ zoekterm: "" })}
          >
            Wis alle filters
          </Button>
        )}
      </div>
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
