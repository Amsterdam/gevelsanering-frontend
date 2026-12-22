import type { ReactNode } from "react"
import { Table as ADSTable } from "@amsterdam/design-system-react"

type Column<T> = {
  key: string
  title: string
  render: (row: T) => ReactNode
}

type Props<T extends { id: number }> = {
  caption: string
  columns: readonly Column<T>[]
  data: readonly T[]
}

export function Table<T extends { id: number }>({
  caption,
  columns,
  data,
}: Props<T>) {
  return (
    <ADSTable>
      <ADSTable.Caption>{caption}</ADSTable.Caption>
      <ADSTable.Header>
        <ADSTable.Row>
          {columns.map(({ key, title }) => (
            <ADSTable.HeaderCell key={key} scope="col">
              {title}
            </ADSTable.HeaderCell>
          ))}
        </ADSTable.Row>
      </ADSTable.Header>
      <ADSTable.Body>
        {data.map((row) => (
          <ADSTable.Row key={row.id}>
            {columns.map(({ key, render }) => (
              <ADSTable.Cell key={key}>{render(row)}</ADSTable.Cell>
            ))}
          </ADSTable.Row>
        ))}
      </ADSTable.Body>
    </ADSTable>
  )
}
