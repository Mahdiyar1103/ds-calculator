import type { Dimension, ElementCountInput, ElementCountResult } from '../../types/array';

/** Number of elements in one dimension: U - L + 1 (bounds are inclusive). */
export function dimensionSize(dimension: Dimension): bigint {
  return dimension.upper - dimension.lower + 1n;
}

/** N = Π (U_i - L_i + 1) */
export function calculateElementCount(input: ElementCountInput): ElementCountResult {
  const dimensions = input.dimensions.map((d, index) => ({
    dimension: index + 1,
    lower: d.lower,
    upper: d.upper,
    size: dimensionSize(d),
  }));
  const total = dimensions.reduce((product, d) => product * d.size, 1n);
  return { dimensions, total };
}
