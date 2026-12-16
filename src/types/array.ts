export type StorageOrder = 'row' | 'column';

/** Inclusive bounds of one array dimension. */
export interface Dimension {
  lower: bigint;
  upper: bigint;
}

/** Text exactly as typed by the user (before validation). */
export interface RawDimensionInput {
  lower: string;
  upper: string;
  index: string;
}

export interface RawElementCountInput {
  dimensionCount: string;
  dimensions: RawDimensionInput[];
}

export interface RawAddressInput extends RawElementCountInput {
  baseAddress: string;
  elementSize: string;
  order: StorageOrder;
}

export interface ElementCountInput {
  dimensions: Dimension[];
}

export interface AddressInput {
  dimensions: Dimension[];
  /** Target index for each dimension. */
  indices: bigint[];
  baseAddress: bigint;
  /** Element size w, in bytes. */
  elementSize: bigint;
}

export type ArrayField =
  | 'dimensionCount'
  | 'lower'
  | 'upper'
  | 'index'
  | 'baseAddress'
  | 'elementSize'
  | 'general';

export type ArrayErrorCode =
  | 'DIMENSION_COUNT_INVALID'
  | 'FIELD_EMPTY'
  | 'NOT_INTEGER'
  | 'UPPER_LESS_THAN_LOWER'
  | 'INDEX_OUT_OF_RANGE'
  | 'NEGATIVE_BASE_ADDRESS'
  | 'NONPOSITIVE_ELEMENT_SIZE'
  | 'VALUE_TOO_LARGE'
  | 'ADDRESS_OVERFLOW';

export interface ArrayInputError {
  code: ArrayErrorCode;
  field: ArrayField;
  /** Zero-based dimension the error belongs to (for per-dimension fields). */
  dimension?: number;
  /** Values substituted into the translated message. */
  params?: Record<string, string>;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: ArrayInputError[] };

/* ---------- calculation results ---------- */

export interface DimensionCountDetail {
  /** One-based dimension number. */
  dimension: number;
  lower: bigint;
  upper: bigint;
  /** Number of elements in this dimension: U - L + 1. */
  size: bigint;
}

export interface ElementCountResult {
  dimensions: DimensionCountDetail[];
  total: bigint;
}

export interface OffsetTerm {
  /** One-based dimension number j. */
  dimension: number;
  index: bigint;
  lower: bigint;
  /** i_j - L_j */
  difference: bigint;
  /** One-based numbers of the dimensions whose sizes are multiplied (may be empty). */
  multiplierDimensions: number[];
  multiplierSizes: bigint[];
  /** Product of multiplierSizes (1 when empty). */
  multiplier: bigint;
  /** difference * multiplier */
  value: bigint;
}

export interface AddressResult {
  order: StorageOrder;
  dimensions: Dimension[];
  /** N_j = U_j - L_j + 1 for each dimension. */
  sizes: bigint[];
  indices: bigint[];
  baseAddress: bigint;
  elementSize: bigint;
  terms: OffsetTerm[];
  /** Linear offset (in elements) from the first element. */
  offset: bigint;
  /** Offset converted to bytes: w * Offset. */
  byteOffset: bigint;
  /** Final memory address: BA + w * Offset. */
  address: bigint;
}
