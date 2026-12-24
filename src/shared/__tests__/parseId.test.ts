import { parseId } from "../parseId"

it.each([
  ["1", 1],
  ["120", 120],
])("parses %s", (value, id) => {
  expect(parseId(value)).toBe(id)
})

it.each([undefined, "", "0", "-1", "1.5", "01", "1a", "9007199254740993"])(
  "rejects %s",
  (value) => {
    expect(parseId(value)).toBeUndefined()
  },
)
