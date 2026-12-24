import { useParams } from "react-router"
import { Grid, Paragraph } from "@amsterdam/design-system-react"
import { useUitvoeringsProject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { UitvoeringsAdresList } from "@/components/uitvoeringsprojecten/UitvoeringsAdresList"
import NotFoundPage from "@/pages/errors/NotFoundPage"
import { parseId } from "@/shared/parseId"

function UitvoeringsProjectDetails({
  id,
  saneringsprojectId,
}: {
  id: number
  saneringsprojectId: number
}) {
  const { data, isPending, isError } = useUitvoeringsProject(id)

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
          <Paragraph>Het uitvoeringsproject kon niet worden geladen.</Paragraph>
        ) : (
          data && <UitvoeringsAdresList projectId={id} />
        )}
      </Grid.Cell>
    </DefaultLayout>
  )
}

export default function UitvoeringsProjectDetailPage() {
  const { id, uitvoeringsprojectId } = useParams()
  const saneringsprojectId = parseId(id)
  const projectId = parseId(uitvoeringsprojectId)
  if (saneringsprojectId === undefined || projectId === undefined) {
    return <NotFoundPage />
  }

  return (
    <UitvoeringsProjectDetails
      id={projectId}
      saneringsprojectId={saneringsprojectId}
    />
  )
}
