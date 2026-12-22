import { useParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  Grid,
  Paragraph,
} from "@amsterdam/design-system-react"
import { useUitvoeringsProject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { UitvoeringsAdresList } from "@/components/uitvoeringsprojecten/UitvoeringsAdresList"
import NotFoundPage from "@/pages/errors/NotFoundPage"

function UitvoeringsProjectDetails({
  id,
  saneringsprojectId,
}: {
  id: number
  saneringsprojectId: number
}) {
  const { data, isPending, isError, refetch } = useUitvoeringsProject(id)

  if (data && data.saneringsproject !== saneringsprojectId) {
    return <NotFoundPage />
  }

  return (
    <DefaultLayout>
      <PageHeading
        title={data ? `Uitvoeringsproject ${data.naam}` : "Uitvoeringsproject"}
      />
      <Grid.Cell span="all">
        {isPending && (
          <Paragraph role="status">Uitvoeringsproject laden...</Paragraph>
        )}
        {isError ? (
          <Alert
            heading="Uitvoeringsproject ophalen mislukt"
            headingLevel={2}
            severity="error"
            role="alert"
          >
            <Column>
              <Paragraph>
                Het uitvoeringsproject kon niet worden opgehaald. Probeer het
                opnieuw.
              </Paragraph>
              <Button onClick={() => void refetch()}>Opnieuw proberen</Button>
            </Column>
          </Alert>
        ) : (
          data && <UitvoeringsAdresList projectId={id} />
        )}
      </Grid.Cell>
    </DefaultLayout>
  )
}

export default function UitvoeringsProjectDetailPage() {
  const { id, uitvoeringsprojectId } = useParams()
  const saneringsprojectId = Number(id)
  const projectId = Number(uitvoeringsprojectId)
  if (
    !id ||
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(saneringsprojectId) ||
    !uitvoeringsprojectId ||
    !/^[1-9]\d*$/.test(uitvoeringsprojectId) ||
    !Number.isSafeInteger(projectId)
  ) {
    return <NotFoundPage />
  }

  return (
    <UitvoeringsProjectDetails
      id={projectId}
      saneringsprojectId={saneringsprojectId}
    />
  )
}
