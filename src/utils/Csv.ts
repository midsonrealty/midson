// Spreadsheets run a cell that starts with one of these as a formula.
const formulaStart = /^[=+\-@\t\r]/u;

const escapeCell = (value: string) => {
  const text = formulaStart.test(value) ? `'${value}` : value;

  return `"${text.replaceAll('"', '""')}"`;
};

/**
 * Builds a CSV file that opens safely in a spreadsheet, whatever visitors typed.
 * @param rows - The rows of cells, headings first.
 * @returns The file's text, with the mark Excel needs to read accents.
 */
export const buildCsv = (rows: (string | null)[][]) =>
  `\uFEFF${rows.map((row) => row.map((cell) => escapeCell(cell ?? '')).join(',')).join('\r\n')}`;
