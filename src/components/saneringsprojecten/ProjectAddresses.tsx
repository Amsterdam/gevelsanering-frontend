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
import { PROJECTS_PAGE_SIZE, useSaneringsprojectAdressen } from "@/api/hooks"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { AddressFilters } from "@/components/filters/AddressFilters"
import { Table } from "@/components/Table/Table"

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
  const [searchParams, setSearchParams] = useSearchParams()
  const zoek = searchParams.get("zoek") ?? ""
  const status = searchParams.get("status") ?? ""
  const requestedPage = Number(searchParams.get("pagina") ?? 1)
  const pagina =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const { data, isPending, isError, refetch } = useSaneringsprojectAdressen(
    projectId,
    pagina,
    { zoek, status },
  )

  const onFilter = (search: string, addressStatus: string) => {
    const next = new URLSearchParams(searchParams)
    if (search) next.set("zoek", search)
    else next.delete("zoek")
    if (addressStatus) next.set("status", addressStatus)
    else next.delete("status")
    next.delete("pagina")
    setSearchParams(next)
  }

  const pageLink = (page: number) => {
    const next = new URLSearchParams(searchParams)
    next.set("pagina", String(page))
    return `?${next}`
  }

  return (
    <Column gap="large">
      <Heading level={2}>Adressen</Heading>
      <AddressFilters zoek={zoek} status={status} onFilter={onFilter} />
      {isPending && <Paragraph role="status">Adressen laden...</Paragraph>}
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
        data && (
          <>
            {data.results.length > 0 ? (
              <Table
                caption={`Adressen (${data.count})`}
                columns={columns}
                data={data.results}
              />
            ) : (
              <Paragraph role="status">
                {zoek || status
                  ? "Geen adressen gevonden met deze filters."
                  : "Geen adressen gevonden in dit project."}
              </Paragraph>
            )}
            {data.count > PROJECTS_PAGE_SIZE && (
              <Pagination
                accessibleName="Adressen"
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
