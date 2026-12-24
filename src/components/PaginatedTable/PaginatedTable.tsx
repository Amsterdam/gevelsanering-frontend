import { type ComponentProps } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { Pagination, Row } from "@amsterdam/design-system-react"
import { RouterLink } from "@/components/DefaultLayout/RouterLink"
import { Table } from "@/components/Table/Table"

type Props<T extends { id: number }> = Pick<
  ComponentProps<typeof Table<T>>,
  "columns" | "emptyPlaceholder"
> & {
  /** What the rows are, in the plural: "Adressen". */
  name: string
  query: UseQueryResult<{ count: number; results: T[] }>
  page: number
  pageSize: number
  pageLink: (page: number) => string
}

/**
 * A page of a list from the API. When it could not load the table says so: the
 * toast of the error (see queryClient) goes away.
 */
export function PaginatedTable<T extends { id: number }>({
  name,
  query: { data, isPending, isPlaceholderData, isError },
  page,
  pageSize,
  pageLink,
  columns,
  emptyPlaceholder,
}: Props<T>) {
  const isLoading = isPending || isPlaceholderData

  return (
    <>
      {isLoading && (
        <p className="ams-visually-hidden" role="status">
          {name} laden...
        </p>
      )}
      <Table
        caption={name}
        hideCaption
        fullWidth
        columns={columns}
        data={data?.results ?? []}
        loading={isLoading}
        // As many as the page before had, so the table keeps its height.
        numLoadingRows={data?.results.length || 5}
        emptyPlaceholder={
          isError
            ? `De ${name.toLowerCase()} konden niet worden geladen.`
            : emptyPlaceholder
        }
      />
      {data && data.count > pageSize && (
        <Row align="center">
          <Pagination
            accessibleName={name}
            page={page}
            totalPages={Math.ceil(data.count / pageSize)}
            linkComponent={RouterLink}
            linkTemplate={pageLink}
          />
        </Row>
      )}
    </>
  )
}
