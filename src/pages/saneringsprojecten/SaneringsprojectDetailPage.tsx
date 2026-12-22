import { useParams, useSearchParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  DescriptionList,
  Grid,
  Heading,
  Paragraph,
  Tabs,
} from "@amsterdam/design-system-react"
import { useSaneringsproject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { ProjectAddresses } from "@/components/saneringsprojecten/ProjectAddresses"
import { UitvoeringsProjectList } from "@/components/saneringsprojecten/UitvoeringsProjectList"
import NotFoundPage from "@/pages/errors/NotFoundPage"

function ProjectDetails({ id }: { id: number }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get("tabblad")
  const activeTab =
    requestedTab === "adressen" || requestedTab === "uitvoeringsprojecten"
      ? requestedTab
      : "algemeen"
  const { data, isPending, isError, refetch } = useSaneringsproject(id)
  const contact = data?.contactpersoon
  const contactDetails = [
    { label: "Naam", value: contact?.naam },
    { label: "Rol", value: contact?.rol },
    { label: "E-mailadres", value: contact?.email },
    { label: "Telefoonnummer", value: contact?.telefoon },
  ]

  const onTabChange = (tab: string) => {
    const next = new URLSearchParams(searchParams)
    if (tab === "algemeen") next.delete("tabblad")
    else next.set("tabblad", tab)
    setSearchParams(next)
  }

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
          <Grid.Cell span="all">
            <Tabs activeTab={activeTab} onTabChange={onTabChange}>
              <Tabs.List aria-label="Projectinformatie">
                <Tabs.Button aria-controls="algemeen">Algemeen</Tabs.Button>
                <Tabs.Button aria-controls="adressen">Adressen</Tabs.Button>
                <Tabs.Button aria-controls="uitvoeringsprojecten">
                  Uitvoeringsprojecten
                </Tabs.Button>
              </Tabs.List>
              <Tabs.Panel id="algemeen">
                <Column gap="large">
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
                </Column>
              </Tabs.Panel>
              <Tabs.Panel id="uitvoeringsprojecten">
                <UitvoeringsProjectList projectId={id} />
              </Tabs.Panel>
              <Tabs.Panel id="adressen">
                <ProjectAddresses projectId={id} />
              </Tabs.Panel>
            </Tabs>
          </Grid.Cell>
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
