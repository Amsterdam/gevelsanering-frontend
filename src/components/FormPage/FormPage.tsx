import { type ReactNode } from "react"
import {
  type FieldValues,
  type SubmitHandler,
  type UseFormReturn,
  useFormState,
} from "react-hook-form"
import {
  ActionGroup,
  Button,
  Column,
  Grid,
  type GridCellProps,
  InvalidFormAlert,
} from "@amsterdam/design-system-react"
import { FormProvider } from "@amsterdam/ee-ads-rhf"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"
import { mapErrorsToAlert } from "@/shared/mapErrorsToAlert"

type Props<T extends FieldValues> = {
  title: string
  /** The react-hook-form form the fields (the children) belong to. */
  form: UseFormReturn<T>
  onSubmit: SubmitHandler<T>
  /**
   * The text of the submit button below the fields. Without it there are no
   * buttons there: the page places its submit button itself.
   */
  submitText?: string
  /** While saving: the submit button is off and says so. */
  isPending?: boolean
  /** Where the second button ("Annuleren") goes. Without it there is none. */
  onCancel?: () => void
  /** At the top of the white area, outside the form: e.g. the step and filters. */
  summary?: ReactNode
  /** At the bottom of the white area, outside the form: e.g. a list with filters. */
  below?: ReactNode
  /**
   * How many columns of the white area the fields and buttons take. By default
   * half on a wider window; a form with a table can take "all".
   */
  span?: GridCellProps["span"]
  /** The fields of the form (@amsterdam/ee-ads-rhf). */
  children: ReactNode
}

/**
 * The page of a form (from zaken-frontend): the title and in a white area the
 * fields and the buttons. What is wrong after a try to save is listed above the
 * white area, with links to the fields, and said at each field.
 */
export function FormPage<T extends FieldValues>({
  title,
  form,
  onSubmit,
  submitText,
  isPending = false,
  onCancel,
  summary,
  below,
  span = { narrow: 4, medium: 6, wide: 6 },
  children,
}: Props<T>) {
  const { errors } = useFormState({ control: form.control })
  const alertErrors = mapErrorsToAlert(errors)

  return (
    <DefaultLayout>
      <PageHeading title={title} />
      {alertErrors.length > 0 && (
        <Grid.Cell span="all" appearance="transparent">
          <InvalidFormAlert errors={alertErrors} headingLevel={2} />
        </Grid.Cell>
      )}
      <Grid.Cell span="all">
        <Column gap="large">
          {summary}
          <FormProvider form={form} onSubmit={onSubmit}>
            <Grid className="grid-in-cell">
              <Grid.Cell span={span} appearance="transparent">
                <Column gap="large">
                  {children}
                  {/* In a block of its own, or the column stretches the buttons. */}
                  {submitText && (
                    <div>
                      <ActionGroup>
                        <Button type="submit" disabled={isPending}>
                          {isPending ? "Bezig met opslaan…" : submitText}
                        </Button>
                        {onCancel && (
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={onCancel}
                          >
                            Annuleren
                          </Button>
                        )}
                      </ActionGroup>
                    </div>
                  )}
                </Column>
              </Grid.Cell>
            </Grid>
          </FormProvider>
          {below}
        </Column>
      </Grid.Cell>
    </DefaultLayout>
  )
}
