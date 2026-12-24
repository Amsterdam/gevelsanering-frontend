import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { useNavigate, useSearchParams } from "react-router"
import {
  Button,
  Column,
  Heading,
  Paragraph,
  Row,
  StandaloneLink,
} from "@amsterdam/design-system-react"
import { ChevronBackwardIcon } from "@amsterdam/design-system-react-icons"
import { TextInputControl } from "@amsterdam/ee-ads-rhf"
import { useCreateUitvoeringsproject } from "@/api/hooks"
import { AddressFilters } from "@/components/addresses/AddressFilters"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { FormPage } from "@/components/FormPage/FormPage"
import { useToast } from "@/components/toasts/useToast"
import { formatNumAddresses } from "@/shared/formatNumAddresses"
import { AddressSelection } from "./AddressSelection"
import { nameRules } from "./nameRules"

type FormValues = {
  naam: string
  adressen: number[]
}

const STEP_PARAM = "stap"
const ADDRESS_STEP = "adressen"

/**
 * Creates an uitvoeringsproject in two steps: its name and its addresses. The
 * step is in the URL, so the back button of the browser goes to the step
 * before. Nothing is saved before the end of the last step.
 */
export function CreateForm({
  saneringsprojectId,
}: {
  saneringsprojectId: number
}) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { showToast } = useToast()
  const { mutate, isPending } = useCreateUitvoeringsproject(saneringsprojectId)
  const form = useForm<FormValues>({
    defaultValues: { naam: "", adressen: [] },
  })
  const hasAddresses =
    useWatch({ control: form.control, name: "adressen" }).length > 0
  // The name of the first step. Without one (after a refresh) it starts there.
  const [name, setName] = useState("")
  const isAddressStep =
    name !== "" && searchParams.get(STEP_PARAM) === ADDRESS_STEP
  const projectPath = `/saneringsprojecten/${saneringsprojectId}`

  // What is wrong in one step is not shown in, and does not block, the other.
  useEffect(() => form.clearErrors(), [form, isAddressStep])

  const onSubmitName = ({ naam }: FormValues) => {
    setName(naam.trim())
    setSearchParams({ [STEP_PARAM]: ADDRESS_STEP })
  }

  const onSubmitAddresses = ({ adressen }: FormValues) => {
    // Enter in a checkbox submits the form too, also without the button.
    if (adressen.length === 0) return
    mutate(
      { naam: name, sanerings_adres_ids: adressen },
      {
        onSuccess: ({ id }) => {
          showToast({
            title: "Uitvoeringsproject aangemaakt",
            description: (
              <>
                <strong>{name}</strong> is aangemaakt met{" "}
                {formatNumAddresses(adressen.length)}.
              </>
            ),
            severity: "success",
          })
          navigate(`${projectPath}/uitvoeringsprojecten/${id}`, {
            replace: true,
          })
        },
      },
    )
  }

  if (!isAddressStep) {
    return (
      <FormPage
        title="Uitvoeringsproject aanmaken"
        form={form}
        onSubmit={onSubmitName}
        submitText="Volgende stap"
        onCancel={() => navigate(`${projectPath}?tab=uitvoeringsprojecten`)}
      >
        <Heading level={2}>Stap 1 van 2: Naam</Heading>
        <TextInputControl<FormValues>
          name="naam"
          label="Naam"
          maxLength={255}
          registerOptions={nameRules}
        />
      </FormPage>
    )
  }

  return (
    <FormPage
      title="Uitvoeringsproject aanmaken"
      form={form}
      onSubmit={onSubmitAddresses}
      span="all"
      summary={
        <>
          <Column gap="small">
            {/* In a block of its own, or the column stretches the link. */}
            <div>
              <StandaloneLink
                href={`${projectPath}/uitvoeringsprojecten/nieuw`}
                icon={ChevronBackwardIcon}
                linkComponent={RouterLink}
              >
                Vorige stap
              </StandaloneLink>
            </div>
            <Row align="between" alignVertical="center" wrap>
              <Heading level={2}>Stap 2 van 2: Adressen kiezen</Heading>
              {/* Only there when an address is chosen. It keeps its room, so
                  nothing moves when it appears. This is outside the form, so the
                  button submits it itself. */}
              <Button
                type="button"
                style={{ visibility: hasAddresses ? "visible" : "hidden" }}
                disabled={isPending}
                onClick={() => void form.handleSubmit(onSubmitAddresses)()}
              >
                {isPending
                  ? "Bezig met opslaan…"
                  : "Uitvoeringsproject aanmaken"}
              </Button>
            </Row>
            <Paragraph>
              Kies de adressen voor <strong>{name}</strong>.
            </Paragraph>
          </Column>
          <AddressFilters />
        </>
      }
    >
      <AddressSelection
        control={form.control}
        name="adressen"
        saneringsprojectId={saneringsprojectId}
      />
    </FormPage>
  )
}
