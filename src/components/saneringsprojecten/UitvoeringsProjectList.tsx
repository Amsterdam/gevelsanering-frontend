import {
  Alert,
  Button,
  Column,
  Heading,
  Pagination,
  Paragraph,
  Row,
  StandaloneLink,
} from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import {
  PROJECTS_PAGE_SIZE,
  useSaneringsprojectUitvoeringsprojecten,
} from "@/api/hooks"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { Table } from "@/components/Table/Table"
import { useListParams } from "@/hooks/useListParams"

type UitvoeringsProject = components["schemas"]["UitvoeringsProject"]

const columns = [
  {
    key: "naam",
    title: "Naam",
    render: (project: UitvoeringsProject) => project.naam,
  },
  {
    key: "num_adressen",
    title: "Aantal adressen",
    render: (project: UitvoeringsProject) => project.num_adressen,
  },
  {
    key: "details",
    title: <span className="ams-visually-hidden">Details</span>,
    render: (project: UitvoeringsProject) => (
      <StandaloneLink
        href={`/saneringsprojecten/${project.saneringsproject}/uitvoeringsprojecten/${project.id}`}
        linkComponent={RouterLink}
        // Names are not unique, so the number is part of it.
        aria-label={`Projectdetails van ${project.naam} (uitvoeringsproject ${project.id})`}
      >
        Projectdetails
      </StandaloneLink>
    ),
  },
]

export function UitvoeringsProjectList({ projectId }: { projectId: number }) {
  const { page, pageLink } = useListParams("uitvoeringspagina")
  const { data, isPending, isPlaceholderData, isError, refetch } =
    useSaneringsprojectUitvoeringsprojecten(projectId, page)
  const isLoading = isPending || isPlaceholderData

  return (
    <Column gap="large">
      <Heading level={2}>
        {data ? `Uitvoeringsprojecten (${data.count})` : "Uitvoeringsprojecten"}
      </Heading>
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
        <>
          {isLoading && (
            <p className="ams-visually-hidden" role="status">
              Uitvoeringsprojecten laden...
            </p>
          )}
          <Table
            caption="Uitvoeringsprojecten"
            hideCaption
            fullWidth
            columns={columns}
            data={data?.results ?? []}
            loading={isLoading}
            numLoadingRows={data?.results.length || 5}
            emptyPlaceholder="Geen uitvoeringsprojecten gevonden in dit saneringsproject."
          />
          {data && data.count > PROJECTS_PAGE_SIZE && (
            <Row align="center">
              <Pagination
                accessibleName="Uitvoeringsprojecten"
                page={page}
                totalPages={Math.ceil(data.count / PROJECTS_PAGE_SIZE)}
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
