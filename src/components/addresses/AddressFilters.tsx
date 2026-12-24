import { Button } from "@amsterdam/design-system-react"
import { CloseIcon } from "@amsterdam/design-system-react-icons"
import { SearchFilter } from "@/components/filters/SearchFilter"
import { SelectFilter } from "@/components/filters/SelectFilter"
import filterStyles from "@/components/filters/filters.module.css"
import { pageSizeOptions, useListParams } from "@/hooks/useListParams"

/**
 * The filters of a list of addresses, in the URL. The search field is a form of
 * its own, so in a page with a form these go outside that form.
 */
export function AddressFilters() {
  const { pageSize, getFilter, setFilters, setPageSize } = useListParams()
  const search = getFilter("zoekterm")

  return (
    <div className={filterStyles.filters}>
      <SearchFilter
        placeholder="Zoek op straatnaam of postcode"
        value={search}
        onSearch={(value) => setFilters({ zoekterm: value })}
      />
      <SelectFilter
        label="Items per pagina"
        options={pageSizeOptions}
        value={String(pageSize)}
        onChange={setPageSize}
      />
      {search && (
        <Button
          className={filterStyles.alignBottom}
          icon={CloseIcon}
          iconBefore
          onClick={() => setFilters({ zoekterm: "" })}
        >
          Wis alle filters
        </Button>
      )}
    </div>
  )
}
