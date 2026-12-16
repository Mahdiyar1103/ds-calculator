import type {
  AddressInput,
  AddressResult,
  OffsetTerm,
  StorageOrder,
} from '../../types/array';
import { dimensionSize } from './elementCount';

/**
 * Which dimensions (zero-based) form the multiplier of term j.
 *  - Row-major   : dimensions j+1 .. n-1  (everything to the right)
 *  - Column-major: dimensions 0 .. j-1    (everything to the left)
 * The list may be empty; an empty product equals 1.
 */
function multiplierDimensions(order: StorageOrder, j: number, n: number): number[] {
  const range = (from: number, to: number): number[] =>
    Array.from({ length: Math.max(0, to - from) }, (_, k) => from + k);
  return order === 'row' ? range(j + 1, n) : range(0, j);
}

/**
 * Shared implementation of
 *   LOC(A[i1..in]) = BA + w × Offset,   Offset = Σ (i_j - L_j) × multiplier_j
 * All arithmetic is BigInt - no Number is mixed in.
 */
export function buildAddressResult(input: AddressInput, order: StorageOrder): AddressResult {
  const { dimensions, indices, baseAddress, elementSize } = input;
  const n = dimensions.length;
  const sizes = dimensions.map(dimensionSize);

  const terms: OffsetTerm[] = dimensions.map((dimension, j) => {
    const index = indices[j] as bigint;
    const difference = index - dimension.lower;
    const dims = multiplierDimensions(order, j, n);
    const multiplierSizes = dims.map((m) => sizes[m] as bigint);
    const multiplier = multiplierSizes.reduce((product, size) => product * size, 1n);
    return {
      dimension: j + 1,
      index,
      lower: dimension.lower,
      difference,
      multiplierDimensions: dims.map((m) => m + 1),
      multiplierSizes,
      multiplier,
      value: difference * multiplier,
    };
  });

  const offset = terms.reduce((sum, term) => sum + term.value, 0n);
  const byteOffset = elementSize * offset;

  return {
    order,
    dimensions,
    sizes,
    indices,
    baseAddress,
    elementSize,
    terms,
    offset,
    byteOffset,
    address: baseAddress + byteOffset,
  };
}

export function calculateAddress(input: AddressInput, order: StorageOrder): AddressResult {
  return buildAddressResult(input, order);
}
