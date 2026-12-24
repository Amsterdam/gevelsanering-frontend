import type { components } from "@/__generated__/apiSchema"
import { formatStreetAndNumber } from "@/shared/formatStreetAndNumber"

type Address = components["schemas"]["ProjectAddress"]

const NOT_PROVIDED = "-"

/** The columns of an address, for a table with rows that contain one. */
export const addressColumns = <T>(getAddress: (row: T) => Address) => [
  {
    key: "straat",
    title: "Straat",
    render: (row: T) => formatStreetAndNumber(getAddress(row)) || NOT_PROVIDED,
  },
  {
    key: "postcode",
    title: "Postcode",
    render: (row: T) => getAddress(row).postal_code || NOT_PROVIDED,
  },
  {
    key: "stad",
    title: "Stad",
    render: (row: T) => getAddress(row).city || NOT_PROVIDED,
  },
]
