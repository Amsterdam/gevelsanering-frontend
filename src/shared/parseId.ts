/** The id from a URL, or undefined when it cannot be one. */
export const parseId = (value: string | undefined) => {
  if (!value || !/^[1-9]\d*$/.test(value)) return undefined
  const id = Number(value)
  return Number.isSafeInteger(id) ? id : undefined
}
