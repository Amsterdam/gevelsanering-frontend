import type { SubmitEvent } from "react"
import {
  Button,
  Column,
  Label,
  Row,
  TextInput,
} from "@amsterdam/design-system-react"

type Props = {
  zoek: string
  status: string
  onFilter: (zoek: string, status: string) => void
}

export function AddressFilters({ zoek, status, onFilter }: Props) {
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onFilter(
      String(formData.get("zoek") ?? "").trim(),
      String(formData.get("status") ?? "").trim(),
    )
  }

  return (
    <form onSubmit={onSubmit} aria-label="Adressen filteren">
      <Row wrap alignVertical="end">
        <Column gap="small">
          <Label htmlFor="adres-zoek">Straatnaam of postcode</Label>
          <TextInput
            key={zoek}
            id="adres-zoek"
            name="zoek"
            defaultValue={zoek}
          />
        </Column>
        <Column gap="small">
          <Label htmlFor="adres-status">Status</Label>
          <TextInput
            key={status}
            id="adres-status"
            name="status"
            defaultValue={status}
          />
        </Column>
        <Button type="submit">Filteren</Button>
      </Row>
    </form>
  )
}
