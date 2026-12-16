import { describe, expect, it } from 'vitest';
import type { AddressInput, Dimension, RawAddressInput } from '../../types/array';
import { calculateAddress } from './address';
import { calculateColumnMajorAddress } from './columnMajor';
import { calculateElementCount } from './elementCount';
import { calculateRowMajorAddress } from './rowMajor';
import { MAX_ADDRESS, validateAddressInput, validateElementCountInput } from './validation';

const dims = (...bounds: Array<[number, number]>): Dimension[] =>
  bounds.map(([lower, upper]) => ({ lower: BigInt(lower), upper: BigInt(upper) }));

/**
 * Independent oracle: physically enumerate every element in storage order and
 * return the zero-based position of `target`. No formula is used.
 */
function enumeratedOffset(
  dimensions: Dimension[],
  target: bigint[],
  order: 'row' | 'column',
): bigint {
  const n = dimensions.length;
  // Index of the dimension that changes fastest while walking through memory.
  const walkOrder = order === 'row' ? [...Array(n).keys()].reverse() : [...Array(n).keys()];
  const current = dimensions.map((d) => d.lower);
  let position = 0n;
  for (;;) {
    if (current.every((value, k) => value === target[k])) return position;
    position += 1n;
    // increment like an odometer, fastest-changing dimension first
    let carried = true;
    for (const k of walkOrder) {
      const d = dimensions[k] as Dimension;
      if (current[k]! < d.upper) {
        current[k] = (current[k] as bigint) + 1n;
        carried = false;
        break;
      }
      current[k] = d.lower;
    }
    if (carried) throw new Error('target not inside the array');
  }
}

function input(dimensions: Dimension[], indices: number[], base = 1000, size = 4): AddressInput {
  return {
    dimensions,
    indices: indices.map(BigInt),
    baseAddress: BigInt(base),
    elementSize: BigInt(size),
  };
}

describe('element count', () => {
  it('1-D array', () => {
    expect(calculateElementCount({ dimensions: dims([0, 9]) }).total).toBe(10n);
  });

  it('2-D array', () => {
    expect(calculateElementCount({ dimensions: dims([1, 4], [1, 5]) }).total).toBe(20n);
  });

  it('3-D array with non-zero lower bounds (A[1..3][0..4][2..5])', () => {
    const result = calculateElementCount({ dimensions: dims([1, 3], [0, 4], [2, 5]) });
    expect(result.dimensions.map((d) => d.size)).toEqual([3n, 5n, 4n]);
    expect(result.total).toBe(60n);
  });

  it('negative bounds', () => {
    // -5..5 has 11 elements, -3..-1 has 3
    expect(calculateElementCount({ dimensions: dims([-5, 5], [-3, -1]) }).total).toBe(33n);
  });

  it('a dimension with a single element', () => {
    expect(calculateElementCount({ dimensions: dims([7, 7], [0, 2]) }).total).toBe(3n);
  });

  it('does not overflow for very large arrays', () => {
    const big = dims([0, 999_999_999_999], [0, 999_999_999_999], [0, 999_999_999_999]);
    expect(calculateElementCount({ dimensions: big }).total).toBe(10n ** 36n);
  });
});

describe('address calculation', () => {
  it('row-major 2-D example worked by hand: A[1..3][1..4], element [2,3], BA=1000, w=4', () => {
    // offset = (2-1)*4 + (3-1) = 6  -> address 1000 + 4*6 = 1024
    const result = calculateRowMajorAddress(input(dims([1, 3], [1, 4]), [2, 3]));
    expect(result.offset).toBe(6n);
    expect(result.address).toBe(1024n);
  });

  it('column-major 2-D example worked by hand: A[1..3][1..4], element [2,3], BA=1000, w=4', () => {
    // offset = (2-1) + (3-1)*3 = 7 -> address 1000 + 4*7 = 1028
    const result = calculateColumnMajorAddress(input(dims([1, 3], [1, 4]), [2, 3]));
    expect(result.offset).toBe(7n);
    expect(result.address).toBe(1028n);
  });

  it('3-D row-major with non-zero bounds', () => {
    // A[1..3][0..4][2..5], element [2,3,4]: N=(3,5,4)
    // offset = (2-1)*5*4 + (3-0)*4 + (4-2) = 20 + 12 + 2 = 34
    const result = calculateRowMajorAddress(input(dims([1, 3], [0, 4], [2, 5]), [2, 3, 4], 5000, 2));
    expect(result.terms.map((t) => t.value)).toEqual([20n, 12n, 2n]);
    expect(result.offset).toBe(34n);
    expect(result.byteOffset).toBe(68n);
    expect(result.address).toBe(5068n);
  });

  it('3-D column-major with non-zero bounds', () => {
    // offset = (2-1) + (3-0)*3 + (4-2)*3*5 = 1 + 9 + 30 = 40
    const result = calculateColumnMajorAddress(input(dims([1, 3], [0, 4], [2, 5]), [2, 3, 4], 5000, 2));
    expect(result.terms.map((t) => t.value)).toEqual([1n, 9n, 30n]);
    expect(result.offset).toBe(40n);
    expect(result.address).toBe(5080n);
  });

  it('1-D array: both orders agree', () => {
    const a = input(dims([-2, 7]), [3], 100, 8);
    expect(calculateRowMajorAddress(a).address).toBe(100n + 8n * 5n);
    expect(calculateColumnMajorAddress(a).address).toBe(100n + 8n * 5n);
  });

  it('first element has offset 0 in both orders', () => {
    const d = dims([-3, 2], [5, 9], [0, 1]);
    const first = input(d, [-3, 5, 0], 4096, 4);
    expect(calculateRowMajorAddress(first).offset).toBe(0n);
    expect(calculateColumnMajorAddress(first).offset).toBe(0n);
  });

  it('last element has offset N-1 in both orders', () => {
    const d = dims([-3, 2], [5, 9], [0, 1]); // 6 * 5 * 2 = 60
    const last = input(d, [2, 9, 1]);
    expect(calculateRowMajorAddress(last).offset).toBe(59n);
    expect(calculateColumnMajorAddress(last).offset).toBe(59n);
  });

  it('matches brute-force enumeration for every element of several arrays', () => {
    const shapes: Dimension[][] = [
      dims([0, 3]),
      dims([1, 3], [1, 4]),
      dims([-1, 1], [2, 4], [0, 2]),
      dims([0, 1], [-2, 0], [3, 4], [1, 2]),
    ];
    for (const shape of shapes) {
      const walk = (k: number, prefix: bigint[]): void => {
        if (k === shape.length) {
          for (const order of ['row', 'column'] as const) {
            const result = calculateAddress(input(shape, prefix.map(Number)), order);
            expect(result.offset).toBe(enumeratedOffset(shape, prefix, order));
          }
          return;
        }
        const d = shape[k] as Dimension;
        for (let v = d.lower; v <= d.upper; v += 1n) walk(k + 1, [...prefix, v]);
      };
      walk(0, []);
    }
  });

  it('works with different element sizes', () => {
    const d = dims([0, 9]);
    for (const w of [1, 2, 4, 8, 16]) {
      expect(calculateRowMajorAddress(input(d, [5], 0, w)).address).toBe(BigInt(5 * w));
    }
  });

  it('handles large base addresses exactly (beyond Number.MAX_SAFE_INTEGER)', () => {
    const base = 2n ** 60n + 1n;
    const result = calculateRowMajorAddress({
      dimensions: dims([0, 9]),
      indices: [3n],
      baseAddress: base,
      elementSize: 8n,
    });
    expect(result.address).toBe(base + 24n);
  });

  it('separates the multiplier lists of the two orders', () => {
    const d = dims([1, 3], [1, 4], [1, 5]);
    const row = calculateRowMajorAddress(input(d, [1, 1, 1]));
    const col = calculateColumnMajorAddress(input(d, [1, 1, 1]));
    expect(row.terms.map((t) => t.multiplierDimensions)).toEqual([[2, 3], [3], []]);
    expect(col.terms.map((t) => t.multiplierDimensions)).toEqual([[], [1], [1, 2]]);
    expect(row.terms[2]?.multiplier).toBe(1n); // empty product
    expect(col.terms[0]?.multiplier).toBe(1n);
  });
});

describe('validation', () => {
  const rawBase = (): RawAddressInput => ({
    dimensionCount: '2',
    dimensions: [
      { lower: '1', upper: '3', index: '2' },
      { lower: '1', upper: '4', index: '3' },
    ],
    baseAddress: '1000',
    elementSize: '4',
    order: 'row',
  });

  it('accepts valid input', () => {
    const result = validateAddressInput(rawBase());
    expect(result.ok).toBe(true);
  });

  it('rejects an index outside its bounds', () => {
    const raw = rawBase();
    raw.dimensions[1] = { lower: '1', upper: '4', index: '5' };
    const result = validateAddressInput(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toEqual([
        { code: 'INDEX_OUT_OF_RANGE', field: 'index', dimension: 1, params: { lower: '1', upper: '4' } },
      ]);
    }
  });

  it('rejects upper < lower', () => {
    const raw = rawBase();
    raw.dimensions[0] = { lower: '5', upper: '2', index: '3' };
    const result = validateAddressInput(raw);
    expect(!result.ok && result.errors.some((e) => e.code === 'UPPER_LESS_THAN_LOWER')).toBe(true);
  });

  it('rejects empty fields and non-integers', () => {
    const raw = rawBase();
    raw.baseAddress = '';
    raw.elementSize = '1.5';
    raw.dimensions[0] = { lower: '', upper: 'x', index: '1' };
    const result = validateAddressInput(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = result.errors.map((e) => e.code);
      expect(codes).toContain('FIELD_EMPTY');
      expect(codes).toContain('NOT_INTEGER');
    }
  });

  it('rejects a negative base address and a non-positive element size', () => {
    const raw = rawBase();
    raw.baseAddress = '-1';
    raw.elementSize = '0';
    const result = validateAddressInput(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = result.errors.map((e) => e.code);
      expect(codes).toContain('NEGATIVE_BASE_ADDRESS');
      expect(codes).toContain('NONPOSITIVE_ELEMENT_SIZE');
    }
  });

  it('rejects an invalid dimension count', () => {
    for (const bad of ['0', '-1', '2.5', 'abc', '99', '']) {
      const raw = rawBase();
      raw.dimensionCount = bad;
      expect(validateAddressInput(raw).ok).toBe(false);
    }
  });

  it('rejects an address that overflows 64 bits', () => {
    const raw = rawBase();
    raw.baseAddress = MAX_ADDRESS.toString();
    const result = validateAddressInput(raw);
    expect(!result.ok && result.errors[0]?.code).toBe('ADDRESS_OVERFLOW');
  });

  it('rejects absurdly large bounds', () => {
    const result = validateElementCountInput({
      dimensionCount: '1',
      dimensions: [{ lower: '0', upper: '1' + '0'.repeat(30), index: '' }],
    });
    expect(!result.ok && result.errors[0]?.code).toBe('VALUE_TOO_LARGE');
  });

  it('element-count validation ignores target indices', () => {
    const result = validateElementCountInput({
      dimensionCount: '1',
      dimensions: [{ lower: '1', upper: '3', index: '' }],
    });
    expect(result.ok).toBe(true);
  });
});
