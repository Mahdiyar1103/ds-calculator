import type {
  AddressResult,
  Dimension,
  DimensionCountDetail,
  OffsetTerm,
} from '../types/array';

/** Negative numbers are wrapped in parentheses when substituted into a formula. */
export function wrapNegative(value: bigint): string {
  return value < 0n ? `(${value})` : value.toString();
}

export function toHex(value: bigint): string {
  return `0x${value.toString(16).toUpperCase()}`;
}

/** "A[1..3][0..4][2..5]" */
export function formatDeclaration(dimensions: Dimension[]): string {
  return `A${dimensions.map((d) => `[${d.lower}..${d.upper}]`).join('')}`;
}

/** "A[2, 3, 4]" */
export function formatTarget(indices: bigint[]): string {
  return `A[${indices.join(', ')}]`;
}

/** "(3 - 1 + 1)" with the bounds of one dimension substituted. */
export function formatSizeExpression(detail: Pick<DimensionCountDetail, 'lower' | 'upper'>): string {
  return `(${wrapNegative(detail.upper)} - ${wrapNegative(detail.lower)} + 1)`;
}

/** "N = (3 - 1 + 1) × (4 - 0 + 1) × (5 - 2 + 1)" */
export function formatCountSubstitution(details: DimensionCountDetail[]): string {
  return `N = ${details.map(formatSizeExpression).join(' × ')}`;
}

/** "N = 3 × 5 × 4 = 60" */
export function formatCountProduct(details: DimensionCountDetail[], total: bigint): string {
  const sizes = details.map((d) => d.size.toString());
  return sizes.length === 1 ? `N = ${total}` : `N = ${sizes.join(' × ')} = ${total}`;
}

/** Symbolic multiplier of a term, e.g. "N2 × N3" or "1" for an empty product. */
export function formatMultiplierSymbolic(term: OffsetTerm): string {
  return term.multiplierDimensions.length === 0
    ? '1'
    : term.multiplierDimensions.map((m) => `N${m}`).join(' × ');
}

/** Numeric multiplier of a term, e.g. "4 × 5" or "1" for an empty product. */
export function formatMultiplierNumeric(term: OffsetTerm): string {
  return term.multiplierSizes.length === 0 ? '1' : term.multiplierSizes.join(' × ');
}

/** "(i1 - L1) × N2 × N3" written with the actual numbers substituted. */
export function formatTermSubstituted(term: OffsetTerm): string {
  return `(${wrapNegative(term.index)} - ${wrapNegative(term.lower)}) × ${formatMultiplierNumeric(term)}`;
}

/** "Offset = (2 - 1) × 5 × 4 + (3 - 0) × 4 + (4 - 2) × 1" */
export function formatOffsetSubstitution(result: AddressResult): string {
  return `Offset = ${result.terms.map(formatTermSubstituted).join(' + ')}`;
}

/** "Offset = 20 + 12 + 2 = 34" */
export function formatOffsetSum(result: AddressResult): string {
  const values = result.terms.map((t) => wrapNegative(t.value));
  return values.length === 1
    ? `Offset = ${result.offset}`
    : `Offset = ${values.join(' + ')} = ${result.offset}`;
}

/** "LOC = 5000 + 2 × 34" */
export function formatAddressSubstitution(result: AddressResult): string {
  return `LOC = ${result.baseAddress} + ${result.elementSize} × ${result.offset}`;
}

/** "LOC = 5000 + 68 = 5068" */
export function formatAddressSum(result: AddressResult): string {
  return `LOC = ${result.baseAddress} + ${result.byteOffset} = ${result.address}`;
}
