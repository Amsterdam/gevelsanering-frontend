import { Fragment } from "react"
import { useParams, useSearchParams } from "react-router"
import {
  Alert,
  Button,
  Column,
  DescriptionList,
  Grid,
  Heading,
  Link,
  Paragraph,
  Skeleton,
  TabNavigation,
} from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsproject } from "@/api/hooks"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { ProjectAddresses } from "@/components/saneringsprojecten/ProjectAddresses"
import { UitvoeringsProjectList } from "@/components/saneringsprojecten/UitvoeringsProjectList"
import NotFoundPage from "@/pages/errors/NotFoundPage"

type Project = components["schemas"]["SaneringsProject"]

const TAB_PARAM = "tab"

// The first tab is the default: it is not in the URL.
const tabs = [
  { id: "contactpersoon", label: "Contactpersoon" },
  { id: "adressen", label: "Adressen" },
  { id: "uitvoeringsprojecten", label: "Uitvoeringsprojecten" },
]

function ContactPerson({ contact }: { contact: Project["contactpersoon"] }) {
  const details = contact && [
    { label: "Voornaam", value: contact.voornaam },
    { label: "Achternaam", value: contact.achternaam },
    { label: "Rol", value: contact.rol },
    {
      label: "E-mailadres",
      value: contact.email && (
        <Link href={`mailto:${contact.email}`}>{contact.email}</Link>
      ),
    },
    {
      label: "Telefoonnummer",
      value: contact.telefoon && (
        <Link href={`tel:${contact.telefoon.replace(/[^+\d]/g, "")}`}>
          {contact.telefoon}
        </Link>
      ),
    },
  ]

  return (
    <Column>
      <Heading level={2}>Contactpersoon</Heading>
      {details ? (
        <DescriptionList termsWidth="narrow">
          {details.map(({ label, value }) => (
            <Fragment key={label}>
              <DescriptionList.Term>{label}</DescriptionList.Term>
              <DescriptionList.Description>
                {value || "-"}
              </DescriptionList.Description>
            </Fragment>
          ))}
        </DescriptionList>
      ) : (
        <Paragraph>Geen contactpersoon opgegeven.</Paragraph>
      )}
    </Column>
  )
}

/** In place of the content of a tab while the project loads. */
function LoadingTab() {
  return (
    <>
      <p className="ams-visually-hidden" role="status">
        Project laden...
      </p>
      <Skeleton>
        <Column>
          <Skeleton.Heading />
          <Skeleton.Paragraph lines={4} />
        </Column>
      </Skeleton>
    </>
  )
}

/**
 * A project: its parts as tabs right below the title, with the content of the
 * tab below them (like an address in zaken-frontend and a VvE in zwd-frontend).
 */
function ProjectDetails({ id }: { id: number }) {
  const [searchParams] = useSearchParams()
  const { data, isError, refetch } = useSaneringsproject(id)
  const activeTab =
    tabs.find((tab) => tab.id === searchParams.get(TAB_PARAM)) ?? tabs[0]

  // The filters and pages of the other tabs stay in the URL.
  const tabLink = (tabId: string) => {
    const next = new URLSearchParams(searchParams)
    if (tabId === tabs[0].id) next.delete(TAB_PARAM)
    else next.set(TAB_PARAM, tabId)
    return `?${next}`
  }

  const renderTab = (project: Project) => {
    switch (activeTab.id) {
      case "adressen":
        return <ProjectAddresses projectId={id} />
      case "uitvoeringsprojecten":
        return <UitvoeringsProjectList projectId={id} />
      default:
        return <ContactPerson contact={project.contactpersoon} />
    }
  }

  return (
    <DefaultLayout>
      <PageHeading title={data?.naam ?? "Projectdetails"} />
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
        <>
          <Grid.Cell span="all" appearance="flush">
            <TabNavigation accessibleName="Onderdelen van dit project">
              <TabNavigation.List>
                {tabs.map((tab) => (
                  <TabNavigation.Link
                    key={tab.id}
                    linkComponent={RouterLink}
                    href={tabLink(tab.id)}
                    aria-current={tab.id === activeTab.id ? "page" : undefined}
                  >
                    {tab.label}
                  </TabNavigation.Link>
                ))}
              </TabNavigation.List>
            </TabNavigation>
          </Grid.Cell>
          <Grid.Cell span="all">
            {data ? renderTab(data) : <LoadingTab />}
          </Grid.Cell>
        </>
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
