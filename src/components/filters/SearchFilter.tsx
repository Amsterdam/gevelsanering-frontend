import { type SubmitEvent, useEffect, useId, useRef } from "react"
import { Field, Label, SearchField } from "@amsterdam/design-system-react"
import styles from "./filters.module.css"

type Props = {
  label?: string
  /** What you can search on, e.g. "Zoek op projectnaam". */
  placeholder: string
  /** The search in the URL. */
  value: string
  onSearch: (value: string) => void
}

const DELAY = 750

/** Searches while you type, after a short pause, or at once with the button. */
export function SearchFilter({
  label = "Zoeken",
  placeholder,
  value,
  onSearch,
}: Props) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const lastSearch = useRef(value)
  // The search runs later: by then another filter may have changed the URL.
  const latestOnSearch = useRef(onSearch)

  useEffect(() => {
    latestOnSearch.current = onSearch
  }, [onSearch])

  // The search changed outside this field ("Wis alle filters", the back
  // button): show that one. Not after a search of its own, as you may have
  // typed on since.
  useEffect(() => {
    if (value === lastSearch.current) return
    window.clearTimeout(timer.current)
    lastSearch.current = value
    if (inputRef.current) inputRef.current.value = value
  }, [value])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const search = () => {
    window.clearTimeout(timer.current)
    const next = inputRef.current?.value.trim() ?? ""
    if (next === lastSearch.current) return
    lastSearch.current = next
    latestOnSearch.current(next)
  }

  const onChange = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(search, DELAY)
  }

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    search()
  }

  return (
    <Field className={styles.search}>
      <Label htmlFor={id}>{label}</Label>
      <SearchField onSubmit={onSubmit}>
        <SearchField.Input
          ref={inputRef}
          id={id}
          label={placeholder}
          placeholder={placeholder}
          defaultValue={value}
          onChange={onChange}
        />
        <SearchField.Button />
      </SearchField>
    </Field>
  )
}
