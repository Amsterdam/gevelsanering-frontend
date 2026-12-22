import type { SubmitEvent } from "react"
import { Column, Label, SearchField } from "@amsterdam/design-system-react"

type Props = {
  naam: string
  onFilter: (naam: string) => void
}

export function NameFilter({ naam, onFilter }: Props) {
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onFilter(String(formData.get("naam") ?? "").trim())
  }

  return (
    <Column gap="small">
      <Label id="projectnaam-label" htmlFor="projectnaam">
        Naam
      </Label>
      <SearchField onSubmit={onSubmit} aria-label="Filteren op naam">
        <SearchField.Input
          key={naam}
          id="projectnaam"
          aria-labelledby="projectnaam-label"
          name="naam"
          defaultValue={naam}
        />
        <SearchField.Button>Filteren</SearchField.Button>
      </SearchField>
    </Column>
  )
}
