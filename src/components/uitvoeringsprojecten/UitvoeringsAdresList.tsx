import { useSearchParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  Heading,
  Pagination,
  Paragraph,
} from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { PROJECTS_PAGE_SIZE, useUitvoeringsProjectAdressen } from "@/api/hooks"
import { addressColumns } from "@/components/addresses/addressColumns"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { Table } from "@/components/Table/Table"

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
  const [searchParams] = useSearchParams()
  const requestedPage = Number(searchParams.get("pagina") ?? 1)
  const pagina =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { data, isPending, isError, refetch } = useUitvoeringsProjectAdressen(
    projectId,
    pagina,
  )

  const pageLink = (page: number) => {
    const next = new URLSearchParams(searchParams)
    next.set("pagina", String(page))
    return `?${next}`
  }

  return (
    <Column gap="large">
      <Heading level={2}>Uitvoeringsadressen</Heading>
      {isPending && (
        <Paragraph role="status">Uitvoeringsadressen laden...</Paragraph>
      )}
      {isError ? (
        <Alert
          heading="Uitvoeringsadressen ophalen mislukt"
          headingLevel={3}
          severity="error"
          role="alert"
        >
          <Column>
            <Paragraph>
              De uitvoeringsadressen konden niet worden opgehaald. Probeer het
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
                caption={`Uitvoeringsadressen (${data.count})`}
                columns={columns}
                data={data.results}
              />
            ) : (
              <Paragraph role="status">
                Geen uitvoeringsadressen gevonden in dit uitvoeringsproject.
              </Paragraph>
            )}
            {data.count > PROJECTS_PAGE_SIZE && (
              <Pagination
                accessibleName="Uitvoeringsadressen"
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
