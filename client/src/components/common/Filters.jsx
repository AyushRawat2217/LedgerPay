import { Search } from 'lucide-react'
import { Button, Field } from './ui.jsx'

export const sortOptions = [
  { value: 'desc', label: 'Newest first' },
  { value: 'asc', label: 'Oldest first' }
]

export function Filters({ values, onApply, searchLabel, filters = [], showSort = true }) {
  function apply(event) {
    event.preventDefault()
    const entries = Object.fromEntries(new FormData(event.currentTarget))
    onApply(Object.fromEntries(Object.entries(entries).filter(([, value]) => value)))
  }

  return <form className="filters" onSubmit={apply} key={JSON.stringify(values)}>
    {searchLabel && <Field label={searchLabel} name="search" type="search" defaultValue={values.search} maxLength={254} />}
    {filters.map(filter => <Field key={filter.name} label={filter.label} name={filter.name}
      options={filter.options} defaultValue={values[filter.name] || ''} />)}
    <Field label="From (UTC)" type="date" name="from" defaultValue={values.from} />
    <Field label="To (UTC)" type="date" name="to" defaultValue={values.to} />
    {showSort && <Field label="Sort" name="sort" options={sortOptions} defaultValue={values.sort || 'desc'} />}
    <div className="filter-actions">
      <Button type="submit" tone="secondary"><Search size={16} aria-hidden="true" /> Apply</Button>
      {Object.values(values).some(Boolean) && <Button tone="ghost" onClick={() => onApply({})}>Clear</Button>}
    </div>
  </form>
}
