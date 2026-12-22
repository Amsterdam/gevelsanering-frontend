import { useParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  DescriptionList,
  Grid,
  Heading,
  Paragraph,
} from "@amsterdam/design-system-react"
import { useSaneringsproject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { ProjectAddresses } from "@/components/saneringsprojecten/ProjectAddresses"
import NotFoundPage from "@/pages/errors/NotFoundPage"

function ProjectDetails({ id }: { id: number }) {
  const { data, isPending, isError, refetch } = useSaneringsproject(id)
  const contact = data?.contactpersoon
  const contactDetails = [
    { label: "Naam", value: contact?.naam },
    { label: "Rol", value: contact?.rol },
    { label: "E-mailadres", value: contact?.email },
    { label: "Telefoonnummer", value: contact?.telefoon },
  ]

  return (
    <DefaultLayout>
      <PageHeading title={data?.naam ?? "Projectdetails"} />
      {isPending && (
        <Grid.Cell span="all">
          <Paragraph role="status">Project laden...</Paragraph>
        </Grid.Cell>
      )}
      {isError ? (
        <Grid.Cell span="all">
          <Alert
            heading="Project ophalen mislukt"
            headingLevel={2}
            severity="error"
            role="alert"
          >
            <Column>
              <Paragraph>
                Het project kon niet worden opgehaald. Probeer het opnieuw.
              </Paragraph>
              <Button onClick={() => void refetch()}>Opnieuw proberen</Button>
            </Column>
          </Alert>
        </Grid.Cell>
      ) : (
        data && (
          <>
            <Grid.Cell span="all">
              <Column>
                <Heading level={2}>Contactpersoon</Heading>
                {contact ? (
                  <DescriptionList>
                    {contactDetails.map(({ label, value }) => (
                      <DescriptionList.Item key={label}>
                        <DescriptionList.Term>{label}</DescriptionList.Term>
                        <DescriptionList.Description>
                          {value || "Niet opgegeven"}
                        </DescriptionList.Description>
                      </DescriptionList.Item>
                    ))}
                  </DescriptionList>
                ) : (
                  <Paragraph>Geen contactpersoon opgegeven.</Paragraph>
                )}
              </Column>
            </Grid.Cell>
            <Grid.Cell span="all">
              <ProjectAddresses projectId={id} />
            </Grid.Cell>
          </>
        )
      )}
    </DefaultLayout>
  )
}

export default function SaneringsprojectDetailPage() {
  const { id } = useParams()
  const projectId = Number(id)
  if (!id || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(projectId)) {
    return <NotFoundPage />
  }

  return <ProjectDetails id={projectId} />
}
