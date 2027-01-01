import { expect, test } from 'vitest';

import { formatValue, parseValue } from '@workspace/crm/utils/people-data';

test('reads the value of a sale however it is written', () => {
  for (const text of ['12500', '12,500', '12.500', '12.500,50', '$12,500.00', '12 500 €']) expect(parseValue(text)).toBe(12500);
  expect(parseValue(' ')).toBeNull();
  for (const text of ['12k', '-5', 'abc', '.']) expect(parseValue(text)).toBeUndefined();
  expect(parseValue(formatValue(1234567))).toBe(1234567);
});
