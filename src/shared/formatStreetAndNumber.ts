import type { components } from "@/__generated__/apiSchema"

type Address = Pick<
  components["schemas"]["ProjectAddress"],
  "street_name" | "number" | "suffix_letter" | "suffix"
>

/** The street and house number in PDOK notation, e.g. "Foppingadreef 26A-1". */
export function formatStreetAndNumber({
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
