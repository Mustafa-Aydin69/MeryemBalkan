import { describe, it, expect } from 'vitest';
import { parsePrice } from '../app/lib/parsePrice';

describe('parsePrice', () => {
  it.each([
    ['2.500 TL', 2500],
    ['15.000TL', 15000],
    ['₺2.500', 2500],
    ['2.500', 2500],
    ['1.250.000', 1250000],
    ['2500', 2500],
    ['2.500,50 TL', 2500.5],
    ['999,99', 999.99],
    ['2500.5', 2500.5],
    ['2500.5 TL', 2500.5],
    ['  2.500 tl ', 2500],
    ['0', 0],
    [2500, 2500],
    [2500.5, 2500.5],
  ])('reads %j as %d', (raw, expected) => {
    expect(parsePrice(raw)).toBe(expected);
  });

  it.each([
    '', '   ', 'TL', 'Fiyat sorunuz', '1.000 - 1.500 TL', '-2.500', '2.50.000', '2500.500', '2,500', '2,500.50',
    NaN, Infinity, -1, null, undefined, true, [2500],
  ])('refuses %j', (raw) => {
    expect(parsePrice(raw)).toBeNull();
  });
});
