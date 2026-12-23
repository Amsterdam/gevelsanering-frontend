import type { ReactNode } from "react"
import { Skeleton, Table as ADSTable } from "@amsterdam/design-system-react"
import styles from "./Table.module.css"

type Column<T> = {
  key: string
  title: ReactNode
  render: (row: T) => ReactNode
}

type Props<T extends { id: number }> = {
  caption: string
  /** Keeps the caption for screen readers only, e.g. below a title that says the same. */
  hideCaption?: boolean
  columns: readonly Column<T>[]
  data: readonly T[]
  /** What the table says without rows. */
  emptyPlaceholder?: ReactNode
  fullWidth?: boolean
  /** Shows loading rows in place of the data. */
  loading?: boolean
  numLoadingRows?: number
}

export function Table<T extends { id: number }>({
  caption,
  hideCaption = false,
  columns,
  data,
  emptyPlaceholder,
  fullWidth = false,
  loading = false,
  numLoadingRows = 5,
}: Props<T>) {
  return (
    <ADSTable className={fullWidth ? styles.fullWidth : undefined}>
      <ADSTable.Caption
        className={hideCaption ? "ams-visually-hidden" : undefined}
      >
        {caption}
      </ADSTable.Caption>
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
        {loading &&
          Array.from({ length: numLoadingRows }, (_, index) => (
            <ADSTable.Row key={index}>
              {columns.map(({ key }) => (
                <ADSTable.Cell key={key}>
                  <Skeleton>
                    <Skeleton.Paragraph lines={1} />
                  </Skeleton>
                </ADSTable.Cell>
              ))}
            </ADSTable.Row>
          ))}
        {!loading &&
          data.map((row) => (
            <ADSTable.Row key={row.id}>
              {columns.map(({ key, render }) => (
                <ADSTable.Cell key={key}>{render(row)}</ADSTable.Cell>
              ))}
            </ADSTable.Row>
          ))}
        {!loading && data.length === 0 && emptyPlaceholder && (
          <ADSTable.Row>
            <ADSTable.Cell
              colSpan={columns.length}
              className={styles.emptyPlaceholder}
            >
              {emptyPlaceholder}
            </ADSTable.Cell>
          </ADSTable.Row>
        )}
      </ADSTable.Body>
    </ADSTable>
  )
}
