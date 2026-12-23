import { useSearchParams } from "react-router"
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
import type { components } from "@/__generated__/apiSchema"

type Project = components["schemas"]["SaneringsProject"]

// The same choices as the overviews of zaken-frontend.
const PAGE_SIZES = [10, 25, 100]
const DEFAULT_PAGE_SIZE = 25

const pageSizeOptions = PAGE_SIZES.map((size) => ({
  value: String(size),
  label: String(size),
}))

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
  const [searchParams, setSearchParams] = useSearchParams()
  const name = searchParams.get("naam") ?? ""
  const requestedPage = Number(searchParams.get("pagina") ?? 1)
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const requestedPageSize = Number(searchParams.get("perPagina"))
  const pageSize = PAGE_SIZES.includes(requestedPageSize)
    ? requestedPageSize
    : DEFAULT_PAGE_SIZE
  const { data, isPending, isPlaceholderData, isError, refetch } =
    useSaneringsprojecten(name, page, pageSize)
  const isLoading = isPending || isPlaceholderData

  /** Changes a filter in the URL (empty: removes it) and goes back to page 1. */
  const setFilter = (param: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(param, value)
    else next.delete(param)
    next.delete("pagina")
    // A filter is no step in the history: "back" leaves the overview.
    setSearchParams(next, { replace: true })
  }

  const onChangePageSize = (value: string) =>
    setFilter("perPagina", value === String(DEFAULT_PAGE_SIZE) ? "" : value)

  const pageLink = (targetPage: number) => {
    const next = new URLSearchParams(searchParams)
    next.set("pagina", String(targetPage))
    return `?${next}`
  }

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
              onSearch={(value) => setFilter("naam", value)}
            />
            <SelectFilter
              label="Items per pagina"
              options={pageSizeOptions}
              value={String(pageSize)}
              onChange={onChangePageSize}
            />
            {name && (
              <Button
                className={filterStyles.alignBottom}
                icon={CloseIcon}
                iconBefore
                onClick={() => setFilter("naam", "")}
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
