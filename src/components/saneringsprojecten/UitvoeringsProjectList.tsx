import { useSearchParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  Heading,
  Link,
  Pagination,
  Paragraph,
} from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import {
  PROJECTS_PAGE_SIZE,
  useSaneringsprojectUitvoeringsprojecten,
} from "@/api/hooks"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { Table } from "@/components/Table/Table"

type UitvoeringsProject = components["schemas"]["UitvoeringsProject"]

const columns = [
  {
    key: "id",
    title: "Projectnummer",
    render: (project: UitvoeringsProject) => (
      <Link
        href={`/saneringsprojecten/${project.saneringsproject}/uitvoeringsprojecten/${project.id}`}
        linkComponent={RouterLink}
        aria-label={`Uitvoeringsproject ${project.id}`}
      >
        {project.id}
      </Link>
    ),
  },
  {
    key: "contactpersoon",
    title: "Contactpersoon",
    render: (project: UitvoeringsProject) =>
      project.contactpersoon?.naam || "Niet opgegeven",
  },
]

export function UitvoeringsProjectList({ projectId }: { projectId: number }) {
  const [searchParams] = useSearchParams()
  const requestedPage = Number(searchParams.get("uitvoeringspagina") ?? 1)
  const pagina =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { data, isPending, isError, refetch } =
    useSaneringsprojectUitvoeringsprojecten(projectId, pagina)

  const pageLink = (page: number) => {
    const next = new URLSearchParams(searchParams)
    next.set("uitvoeringspagina", String(page))
    return `?${next}`
  }

  return (
    <Column gap="large">
      <Heading level={2}>Uitvoeringsprojecten</Heading>
      {isPending && (
        <Paragraph role="status">Uitvoeringsprojecten laden...</Paragraph>
      )}
      {isError ? (
        <Alert
          heading="Uitvoeringsprojecten ophalen mislukt"
          headingLevel={3}
          severity="error"
          role="alert"
        >
          <Column>
            <Paragraph>
              De uitvoeringsprojecten konden niet worden opgehaald. Probeer het
              opnieuw.
            </Paragraph>
            <Button onClick={() => void refetch()}>Opnieuw proberen</Button>
          </Column>
        </Alert>
      ) : (
        data && (
          <>
            {data.results.length > 0 ? (
              <Table
                caption={`Uitvoeringsprojecten (${data.count})`}
                columns={columns}
                data={data.results}
              />
            ) : (
              <Paragraph role="status">
                Geen uitvoeringsprojecten gevonden in dit saneringsproject.
              </Paragraph>
            )}
            {data.count > PROJECTS_PAGE_SIZE && (
              <Pagination
                accessibleName="Uitvoeringsprojecten"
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
  )
}
