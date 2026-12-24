import { Column, Heading, StandaloneLink } from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsprojectUitvoeringsprojecten } from "@/api/hooks"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { PaginatedTable } from "@/components/PaginatedTable/PaginatedTable"
import { PROJECTS_PAGE_SIZE } from "@/config/pagination"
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
  const query = useSaneringsprojectUitvoeringsprojecten(projectId, page)

  return (
    <Column gap="large">
      <Heading level={2}>
        {query.data
          ? `Uitvoeringsprojecten (${query.data.count})`
          : "Uitvoeringsprojecten"}
      </Heading>
      <PaginatedTable
        name="Uitvoeringsprojecten"
        query={query}
        page={page}
        pageSize={PROJECTS_PAGE_SIZE}
        pageLink={pageLink}
        columns={columns}
        emptyPlaceholder="Geen uitvoeringsprojecten gevonden in dit saneringsproject."
      />
    </Column>
  )
}
