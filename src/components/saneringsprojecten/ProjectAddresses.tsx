import {
  Alert,
  Button,
  Column,
  Heading,
  Pagination,
  Paragraph,
  Row,
} from "@amsterdam/design-system-react"
import { CloseIcon } from "@amsterdam/design-system-react-icons"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsprojectAdressen } from "@/api/hooks"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { SearchFilter } from "@/components/filters/SearchFilter"
import { SelectFilter } from "@/components/filters/SelectFilter"
import filterStyles from "@/components/filters/filters.module.css"
import { Table } from "@/components/Table/Table"
import { pageSizeOptions, useListParams } from "@/hooks/useListParams"

type ProjectAddress = components["schemas"]["SaneringsAdres"]

const columns = [
  {
    key: "adres",
    title: "Adres",
    render: (address: ProjectAddress) => address.adres.full_address,
  },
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
  const status = getFilter("status")
  const { data, isPending, isPlaceholderData, isError, refetch } =
    useSaneringsprojectAdressen(projectId, page, pageSize, {
      zoek: search,
      status,
    })
  const isLoading = isPending || isPlaceholderData
  const hasFilters = search !== "" || status !== ""

  return (
    <Column gap="large">
      <Heading level={2}>
        {data ? `Adressen (${data.count})` : "Adressen"}
      </Heading>
      <div className={filterStyles.filters}>
        <SearchFilter
          placeholder="Zoek op straatnaam of postcode"
          value={search}
          onSearch={(value) => setFilters({ zoekterm: value })}
        />
        {/* The API has no list of statuses yet, so this is no select. */}
        <SearchFilter
          label="Status"
          placeholder="Vul de hele status in"
          value={status}
          onSearch={(value) => setFilters({ status: value })}
        />
        <SelectFilter
          label="Items per pagina"
          options={pageSizeOptions}
          value={String(pageSize)}
          onChange={setPageSize}
        />
        {hasFilters && (
          <Button
            className={filterStyles.alignBottom}
            icon={CloseIcon}
            iconBefore
            onClick={() => setFilters({ zoekterm: "", status: "" })}
          >
            Wis alle filters
          </Button>
        )}
      </div>
      {isError ? (
        <Alert
          heading="Adressen ophalen mislukt"
          headingLevel={3}
          severity="error"
          role="alert"
        >
          <Column>
            <Paragraph>
              De adressen konden niet worden opgehaald. Probeer het opnieuw.
            </Paragraph>
            <Button onClick={() => void refetch()}>Opnieuw proberen</Button>
          </Column>
        </Alert>
      ) : (
        <>
          {isLoading && (
            <p className="ams-visually-hidden" role="status">
              Adressen laden...
            </p>
          )}
          <Table
            caption="Adressen"
            hideCaption
            fullWidth
            columns={columns}
            data={data?.results ?? []}
            loading={isLoading}
            numLoadingRows={data?.results.length || 5}
            emptyPlaceholder={
              hasFilters
                ? "Geen adressen gevonden met deze filters."
                : "Geen adressen gevonden in dit project."
            }
          />
          {data && data.count > pageSize && (
            <Row align="center">
              <Pagination
                accessibleName="Adressen"
                page={page}
                totalPages={Math.ceil(data.count / pageSize)}
                linkComponent={RouterLink}
                linkTemplate={pageLink}
              />
            </Row>
          )}
        </>
      )}
    </Column>
  )
}
