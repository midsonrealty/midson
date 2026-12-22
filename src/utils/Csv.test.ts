import { describe, expect, it } from 'vitest';
import { buildCsv } from './Csv';

describe('CSV', () => {
  it('quotes every cell', () => {
    expect(
      buildCsv([
        ['Name', 'Note'],
        ['Asha "Ash" Rao', null],
      ]),
    ).toBe('\uFEFF"Name","Note"\r\n"Asha ""Ash"" Rao",""');
  });

  it('keeps a spreadsheet from running a cell as a formula', () => {
    expect(buildCsv([['=HYPERLINK("x")', '+91 98']])).toBe(
      '\uFEFF"\'=HYPERLINK(""x"")","\'+91 98"',
    );
  });
});
