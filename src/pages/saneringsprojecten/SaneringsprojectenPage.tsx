import {
  Alert,
  Button,
  Column,
  Grid,
  Pagination,
  Paragraph,
  Row,
  StandaloneLink,
} from "@amsterdam/design-system-react"
import { CloseIcon } from "@amsterdam/design-system-react-icons"
import { useSaneringsprojecten } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { SearchFilter } from "@/components/filters/SearchFilter"
import { SelectFilter } from "@/components/filters/SelectFilter"
import filterStyles from "@/components/filters/filters.module.css"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { Table } from "@/components/Table/Table"
import { pageSizeOptions, useListParams } from "@/hooks/useListParams"
import type { components } from "@/__generated__/apiSchema"

type Project = components["schemas"]["SaneringsProject"]

const columns = [
  {
    key: "naam",
    title: "Naam",
    render: (project: Project) => project.naam,
  },
  {
    key: "num_uitvoeringsprojecten",
    title: "Aantal uitvoeringsprojecten",
    render: (project: Project) => project.num_uitvoeringsprojecten,
  },
  {
    key: "num_adressen",
    title: "Aantal adressen",
    render: (project: Project) => project.num_adressen,
  },
  {
    key: "details",
    title: <span className="ams-visually-hidden">Details</span>,
    render: (project: Project) => (
      <StandaloneLink
        href={`/saneringsprojecten/${project.id}`}
        linkComponent={RouterLink}
        // Names are not unique, so the number is part of it.
        aria-label={`Projectdetails van ${project.naam} (project ${project.id})`}
      >
        Projectdetails
      </StandaloneLink>
    ),
  },
]

export default function SaneringsprojectenPage() {
  const { page, pageSize, getFilter, setFilters, setPageSize, pageLink } =
    useListParams()
  const name = getFilter("zoekterm")
  const { data, isPending, isPlaceholderData, isError, refetch } =
    useSaneringsprojecten(name, page, pageSize)
  const isLoading = isPending || isPlaceholderData

  return (
    <DefaultLayout>
      <PageHeading
        title={
          data ? `Saneringsprojecten (${data.count})` : "Saneringsprojecten"
        }
      />
      <Grid.Cell span="all">
        <Column gap="large">
          <div className={filterStyles.filters}>
            <SearchFilter
              placeholder="Zoek op projectnaam"
              value={name}
              onSearch={(value) => setFilters({ zoekterm: value })}
            />
            <SelectFilter
              label="Items per pagina"
              options={pageSizeOptions}
              value={String(pageSize)}
              onChange={setPageSize}
            />
            {name && (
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
          {isError ? (
            <Alert
              heading="Saneringsprojecten ophalen mislukt"
              headingLevel={2}
              severity="error"
              role="alert"
            >
              <Column>
                <Paragraph>
                  De saneringsprojecten konden niet worden opgehaald. Probeer
                  het opnieuw.
                </Paragraph>
                <Button onClick={() => void refetch()}>Opnieuw proberen</Button>
              </Column>
            </Alert>
          ) : (
            <>
              {isLoading && (
                <p className="ams-visually-hidden" role="status">
                  Saneringsprojecten laden...
                </p>
              )}
              <Table
                caption="Saneringsprojecten"
                hideCaption
                fullWidth
                columns={columns}
                data={data?.results ?? []}
                loading={isLoading}
                // As many as the page before had, so the table keeps its height.
                numLoadingRows={data?.results.length || 5}
                emptyPlaceholder={
                  name
                    ? "Er zijn geen saneringsprojecten gevonden voor de gekozen filters."
                    : "Er zijn nog geen saneringsprojecten."
                }
              />
              {data && data.count > pageSize && (
                <Row align="center">
                  <Pagination
                    accessibleName="Saneringsprojecten"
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
      </Grid.Cell>
    </DefaultLayout>
  )
}
