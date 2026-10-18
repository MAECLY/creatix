import Papa from 'papaparse';

/**
 * Serializes rows to CSV with spreadsheet formula-injection protection.
 *
 * Text cells that start with `=`, `+`, `-`, `@`, tab or carriage return are
 * prefixed with a single quote so Excel / Google Sheets treat them as text
 * instead of evaluating them. Video titles, descriptions, tags and comments
 * come from third-party channels, so they must never run as formulas.
 * Numeric cells are left untouched.
 */
export function toCsv<T>(rows: T[] | Papa.UnparseObject<T>): string {
  return Papa.unparse(rows, { escapeFormulae: true });
}
