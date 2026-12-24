import { useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router"
import { ActionGroup, Button, Row } from "@amsterdam/design-system-react"
import { TextInputControl } from "@amsterdam/ee-ads-rhf"
import type { components } from "@/__generated__/apiSchema"
import { useUpdateUitvoeringsproject } from "@/api/hooks"
import { AddressFilters } from "@/components/addresses/AddressFilters"
import { FormPage } from "@/components/FormPage/FormPage"
import { useToast } from "@/components/toasts/useToast"
import { formatNumAddresses } from "@/shared/formatNumAddresses"
import { AddressSelection } from "./AddressSelection"
import styles from "./EditForm.module.css"
import { nameRules } from "./nameRules"

type FormValues = {
  naam: string
  adressen: number[]
}

/** Changes the name and the addresses of an uitvoeringsproject. */
export function EditForm({
  project,
}: {
  project: components["schemas"]["UitvoeringsProjectDetail"]
}) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { mutate, isPending } = useUpdateUitvoeringsproject(project.id)
  const form = useForm<FormValues>({
    defaultValues: {
      naam: project.naam,
      adressen: project.sanerings_adres_ids,
    },
  })
  const hasAddresses =
    useWatch({ control: form.control, name: "adressen" }).length > 0
  const detailPath = `/saneringsprojecten/${project.saneringsproject}/uitvoeringsprojecten/${project.id}`

  const onSubmit = ({ naam, adressen }: FormValues) => {
    // Enter in the name field submits the form too, also without the button.
    if (adressen.length === 0) return
    mutate(
      { naam: naam.trim(), sanerings_adres_ids: adressen },
      {
        onSuccess: (changed) => {
          showToast({
            title: "Uitvoeringsproject gewijzigd",
            description: (
              <>
                <strong>{changed.naam}</strong> is opgeslagen met{" "}
                {formatNumAddresses(changed.num_adressen)}.
              </>
            ),
            severity: "success",
          })
          navigate(detailPath, { replace: true })
        },
      },
    )
  }

  return (
    <FormPage
      title="Uitvoeringsproject wijzigen"
      form={form}
      onSubmit={onSubmit}
      span="all"
      // The search field is a form of its own, so it goes outside this form.
      below={
        <>
          <AddressFilters />
          <AddressSelection
            control={form.control}
            name="adressen"
            saneringsprojectId={project.saneringsproject}
          />
        </>
      }
    >
      <Row align="between" alignVertical="end" wrap>
        <div className={styles.name}>
          <TextInputControl<FormValues>
            name="naam"
            label="Naam"
            maxLength={255}
            registerOptions={nameRules}
          />
        </div>
        <ActionGroup>
          {/* Only there when an address is chosen, as when creating one. */}
          <Button
            type="submit"
            disabled={isPending}
            style={{ visibility: hasAddresses ? "visible" : "hidden" }}
          >
            {isPending ? "Bezig met opslaan…" : "Opslaan"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(detailPath)}
          >
            Annuleren
          </Button>
        </ActionGroup>
      </Row>
    </FormPage>
  )
}
