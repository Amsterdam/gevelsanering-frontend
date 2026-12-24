import {
  type FieldValues,
  type UseControllerProps,
  useController,
} from "react-hook-form"
import { Checkbox, Column, Paragraph } from "@amsterdam/design-system-react"
import type { components } from "@/__generated__/apiSchema"
import { useSaneringsprojectAdressen } from "@/api/hooks"
import { addressColumns } from "@/components/addresses/addressColumns"
import { PaginatedTable } from "@/components/PaginatedTable/PaginatedTable"
import { useListParams } from "@/hooks/useListParams"
import { formatNumAddresses } from "@/shared/formatNumAddresses"
import { formatStreetAndNumber } from "@/shared/formatStreetAndNumber"
import styles from "./AddressSelection.module.css"

type ProjectAddress = components["schemas"]["SaneringsAdres"]

type Props<T extends FieldValues> = UseControllerProps<T> & {
  saneringsprojectId: number
}

/**
 * A field to choose addresses of a saneringsproject: its value is a list of
 * ids. What is chosen stays chosen on another page of the list or after a
 * search. The filters (AddressFilters) go outside the form.
 */
export function AddressSelection<T extends FieldValues>({
  saneringsprojectId,
  ...controllerProps
}: Props<T>) {
  const {
    field: { value, onChange },
  } = useController(controllerProps)
  const { page, pageSize, getFilter, pageLink } = useListParams()
  const search = getFilter("zoekterm")
  const query = useSaneringsprojectAdressen(
    saneringsprojectId,
    page,
    pageSize,
    search,
  )

  const selected: number[] = value
  // Not the addresses of the page or search before, while the next one loads.
  const idsOnPage =
    (!query.isPlaceholderData && query.data?.results.map(({ id }) => id)) || []
  const numSelectedOnPage = idsOnPage.filter((id) =>
    selected.includes(id),
  ).length
  const isPageSelected =
    idsOnPage.length > 0 && numSelectedOnPage === idsOnPage.length

  const setSelected = (ids: number[], isSelected: boolean) => {
    const others = selected.filter((id) => !ids.includes(id))
    onChange(isSelected ? [...others, ...ids] : others)
  }

  const columns = [
    {
      key: "select",
      title: (
        <Checkbox
          className={styles.checkbox}
          aria-label="Alle adressen op deze pagina"
          checked={isPageSelected}
          indeterminate={numSelectedOnPage > 0 && !isPageSelected}
          disabled={idsOnPage.length === 0}
          onChange={({ target }) => setSelected(idsOnPage, target.checked)}
        />
      ),
      render: ({ id, adres }: ProjectAddress) => (
        <Checkbox
          className={styles.checkbox}
          aria-label={formatStreetAndNumber(adres) || `Adres ${id}`}
          checked={selected.includes(id)}
          onChange={({ target }) => setSelected([id], target.checked)}
        />
      ),
    },
    ...addressColumns((address: ProjectAddress) => address.adres),
    {
      key: "status",
      title: "Status",
      render: (address: ProjectAddress) => address.status,
    },
  ]

  return (
    <Column role="group" aria-label="Adressen">
      <Paragraph role="status">
        <strong>{formatNumAddresses(selected.length)} gekozen</strong>
      </Paragraph>
      <PaginatedTable
        name="Adressen"
        query={query}
        page={page}
        pageSize={pageSize}
        pageLink={pageLink}
        columns={columns}
        emptyPlaceholder={
          search
            ? "Geen adressen gevonden met deze filters."
            : "Geen adressen gevonden in dit saneringsproject."
        }
      />
    </Column>
  )
}
