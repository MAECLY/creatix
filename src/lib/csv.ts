import Papa from 'papaparse';

/**
 * Text cells starting with one of these characters are treated as formulas by
 * Excel / Google Sheets / LibreOffice.
 *
 * The regex is explicit on purpose: Papa's default (`/^[=+\-@\t\r].*$/`)
 * requires the whole value to sit on a single line, so a multiline payload
 * such as `=1+1\nx` slipped through unescaped. Only the first character
 * matters, so no `.*$` and no `m` flag.
 */
export const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Serializes rows to CSV with spreadsheet formula-injection protection.
 *
 * Text cells that start with `=`, `+`, `-`, `@`, tab or carriage return are
 * prefixed with a single quote so spreadsheets treat them as text instead of
 * evaluating them. Video titles, descriptions, tags and comments come from
 * third-party channels, so they must never run as formulas.
 * Numeric cells are left untouched.
 */
export function toCsv<T>(rows: T[] | Papa.UnparseObject<T>): string {
  return Papa.unparse(rows, { escapeFormulae: FORMULA_PREFIX });
}
