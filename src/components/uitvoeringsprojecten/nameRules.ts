const NAME_REQUIRED = "Vul een naam in."

/** The rules of the name field of an uitvoeringsproject. */
export const nameRules = {
  // Without it the label says "niet verplicht".
  required: NAME_REQUIRED,
  validate: (value: unknown) => String(value).trim() !== "" || NAME_REQUIRED,
}
