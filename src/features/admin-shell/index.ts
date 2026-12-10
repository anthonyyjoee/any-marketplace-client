/** Public entry of the admin frame: the layout around every admin page and its building blocks. */
export { AdminLanguageSwitcher } from './components/AdminLanguageSwitcher';
export { AdminShell } from './components/AdminShell';
export { BulkActionBar } from './components/BulkActionBar';
export { ConfirmDialog } from './components/ConfirmDialog';
export { DataTable } from './components/DataTable';
export { DateFilter } from './components/DateFilter';
export type { DataTableColumn, RowSelection } from './components/DataTable';
export { FilterSelect } from './components/FilterSelect';
export { FormSection } from './components/FormSection';
export type { FilterOption } from './components/FilterSelect';
export { LocalizedField } from './components/LocalizedField';
export { PageHeader } from './components/PageHeader';
export { SearchBox } from './components/SearchBox';
export { SignOutButton } from './components/SignOutButton';
export { TablePagination } from './components/TablePagination';
export {
  optionalText,
  optionalWholeNumber,
  requiredText,
  slugField,
  wholeNumber,
} from './form-fields';
export { useFieldError, useFormErrors } from './hooks/useFormErrors';
export type { AdminValidationKey } from './hooks/useFormErrors';
export { useRowSelection } from './hooks/useRowSelection';
export { useTableParams } from './hooks/useTableParams';
export { PAGE_PARAM, SEARCH_PARAM, SORT_PARAM } from './table-params';
