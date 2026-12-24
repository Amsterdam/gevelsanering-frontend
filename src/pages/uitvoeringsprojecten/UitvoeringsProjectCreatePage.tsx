import { useParams } from "react-router"
import { CreateForm } from "@/components/uitvoeringsprojecten/CreateForm"
import NotFoundPage from "@/pages/errors/NotFoundPage"
import { parseId } from "@/shared/parseId"

export default function UitvoeringsProjectCreatePage() {
  const { id } = useParams()
  const saneringsprojectId = parseId(id)
  if (saneringsprojectId === undefined) return <NotFoundPage />

  return <CreateForm saneringsprojectId={saneringsprojectId} />
}
