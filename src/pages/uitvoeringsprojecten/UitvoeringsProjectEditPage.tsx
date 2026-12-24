import { useParams } from "react-router"
import { Grid, Paragraph } from "@amsterdam/design-system-react"
import { useUitvoeringsProject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { EditForm } from "@/components/uitvoeringsprojecten/EditForm"
import NotFoundPage from "@/pages/errors/NotFoundPage"
import { parseId } from "@/shared/parseId"

function UitvoeringsProjectEdit({
  id,
  saneringsprojectId,
}: {
  id: number
  saneringsprojectId: number
}) {
  const { data, isError } = useUitvoeringsProject(id)

  if (data) {
    return data.saneringsproject === saneringsprojectId ? (
      <EditForm project={data} />
    ) : (
      <NotFoundPage />
    )
  }

  return (
    <DefaultLayout>
      <PageHeading title="Uitvoeringsproject wijzigen" />
      <Grid.Cell span="all">
        {isError ? (
          <Paragraph>Het uitvoeringsproject kon niet worden geladen.</Paragraph>
        ) : (
          <Paragraph role="status">Uitvoeringsproject laden...</Paragraph>
        )}
      </Grid.Cell>
    </DefaultLayout>
  )
}

export default function UitvoeringsProjectEditPage() {
  const { id, uitvoeringsprojectId } = useParams()
  const saneringsprojectId = parseId(id)
  const projectId = parseId(uitvoeringsprojectId)
  if (saneringsprojectId === undefined || projectId === undefined) {
    return <NotFoundPage />
  }

  return (
    <UitvoeringsProjectEdit
      id={projectId}
      saneringsprojectId={saneringsprojectId}
    />
  )
}
