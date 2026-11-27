import { expect, it } from 'vitest'
import { csvRow } from '../../src/utils/csv.js'

it('quotes separators, escapes quotes and neutralizes spreadsheet formulas', () => {
  expect(csvRow(['quoted, "value"', '=SUM(1,2)', '  +1', '\ttext', '@x', '－1', 49950]))
    .toBe('"quoted, ""value""","\'=SUM(1,2)","\'  +1","\'\ttext","\'@x","\'－1",49950')
})
