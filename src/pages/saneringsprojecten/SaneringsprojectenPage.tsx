import { useSearchParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  Grid,
  Link,
  Pagination,
  Paragraph,
} from "@amsterdam/design-system-react"
import { PROJECTS_PAGE_SIZE, useSaneringsprojecten } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { NameFilter } from "@/components/filters/NameFilter"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { Table } from "@/components/Table/Table"
import type { components } from "@/__generated__/apiSchema"

type Project = components["schemas"]["SaneringsProject"]

const columns = [
  {
    key: "naam",
    title: "Naam",
    render: (project: Project) => (
      <Link
        href={`/saneringsprojecten/${project.id}`}
        linkComponent={RouterLink}
        aria-label={`${project.naam} (project ${project.id})`}
      >
        {project.naam}
      </Link>
    ),
  },
  {
    key: "contactpersoon",
    title: "Contactpersoon",
    render: (project: Project) =>
      project.contactpersoon?.naam || "Niet opgegeven",
  },
]

export default function SaneringsprojectenPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const naam = searchParams.get("naam") ?? ""
  const requestedPage = Number(searchParams.get("pagina") ?? 1)
  const pagina =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { data, isPending, isError, refetch } = useSaneringsprojecten(
    naam,
    pagina,
  )

  const onFilter = (value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set("naam", value)
    else next.delete("naam")
    next.delete("pagina")
    setSearchParams(next)
  }

  const pageLink = (page: number) => {
    const next = new URLSearchParams(searchParams)
    next.set("pagina", String(page))
    return `?${next}`
  }

  return (
    <DefaultLayout>
      <PageHeading title="Saneringsprojecten" />
      <Grid.Cell span="all">
        <Column gap="large">
          <NameFilter naam={naam} onFilter={onFilter} />
          {isPending && (
            <Paragraph role="status">Saneringsprojecten laden...</Paragraph>
          )}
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
            data && (
              <>
                {data.results.length > 0 ? (
                  <Table
                    caption={`Saneringsprojecten (${data.count})`}
                    columns={columns}
                    data={data.results}
                  />
                ) : (
                  <Paragraph role="status">
                    Geen saneringsprojecten gevonden.
                  </Paragraph>
                )}
                {data.count > PROJECTS_PAGE_SIZE && (
                  <Pagination
                    accessibleName="Saneringsprojecten"
                    page={pagina}
                    totalPages={Math.ceil(data.count / PROJECTS_PAGE_SIZE)}
                    linkComponent={RouterLink}
                    linkTemplate={pageLink}
                  />
                )}
              </>
            )
          )}
        </Column>
      </Grid.Cell>
    </DefaultLayout>
  )
}
