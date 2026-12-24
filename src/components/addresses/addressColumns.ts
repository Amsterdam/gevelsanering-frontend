import type { components } from "@/__generated__/apiSchema"

type Address = components["schemas"]["ProjectAddress"]

const NOT_PROVIDED = "-"

/** The street and house number in PDOK notation, e.g. "Foppingadreef 26A-1". */
function formatStreetAndNumber({
  street_name,
  number,
  suffix_letter,
  suffix,
}: Address) {
  const houseNumber =
    number !== null &&
    `${number}${suffix_letter ?? ""}${suffix ? `-${suffix}` : ""}`
  return [street_name, houseNumber].filter(Boolean).join(" ")
}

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
