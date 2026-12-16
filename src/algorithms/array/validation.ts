import type {
  AddressInput,
  ArrayInputError,
  Dimension,
  ElementCountInput,
  RawAddressInput,
  RawDimensionInput,
  RawElementCountInput,
  ValidationResult,
} from '../../types/array';
import { calculateAddress } from './address';

export const MAX_DIMENSIONS = 8;
/** Largest absolute value accepted for bounds, indices and element size. */
export const MAX_MAGNITUDE = 10n ** 12n;
/** Addresses must fit in a 64-bit address space. */
export const MAX_ADDRESS = 2n ** 64n - 1n;

const EMPTY_DIMENSION: RawDimensionInput = { lower: '', upper: '', index: '' };

type Parsed = { kind: 'ok'; value: bigint } | { kind: 'empty' } | { kind: 'notInteger' };

/** Parses a whole number from text using BigInt (never Number). */
export function parseInteger(raw: string): Parsed {
  const text = raw.trim();
  if (text === '') return { kind: 'empty' };
  if (!/^[+-]?\d+$/.test(text)) return { kind: 'notInteger' };
  return { kind: 'ok', value: BigInt(text) };
}

/** Parses one field, pushing an error (and returning null) when it is unusable. */
function readField(
  raw: string,
  errors: ArrayInputError[],
  where: Pick<ArrayInputError, 'field' | 'dimension'>,
  maxMagnitude: bigint = MAX_MAGNITUDE,
): bigint | null {
  const parsed = parseInteger(raw);
  if (parsed.kind === 'empty') {
    errors.push({ code: 'FIELD_EMPTY', ...where });
    return null;
  }
  if (parsed.kind === 'notInteger') {
    errors.push({ code: 'NOT_INTEGER', ...where });
    return null;
  }
  const magnitude = parsed.value < 0n ? -parsed.value : parsed.value;
  if (magnitude > maxMagnitude) {
    errors.push({ code: 'VALUE_TOO_LARGE', ...where, params: { max: maxMagnitude.toString() } });
    return null;
  }
  return parsed.value;
}

function readDimensionCount(raw: string, errors: ArrayInputError[]): number | null {
  const parsed = parseInteger(raw);
  if (parsed.kind === 'empty') {
    errors.push({ code: 'FIELD_EMPTY', field: 'dimensionCount' });
    return null;
  }
  if (parsed.kind === 'notInteger' || parsed.value < 1n || parsed.value > BigInt(MAX_DIMENSIONS)) {
    errors.push({
      code: 'DIMENSION_COUNT_INVALID',
      field: 'dimensionCount',
      params: { max: String(MAX_DIMENSIONS) },
    });
    return null;
  }
  return Number(parsed.value); // safe: 1..MAX_DIMENSIONS
}

/** Reads the bounds (and optionally the target indices) of every dimension. */
function readDimensions(
  raw: RawElementCountInput,
  count: number,
  withIndices: boolean,
  errors: ArrayInputError[],
): { dimensions: Dimension[]; indices: bigint[] } | null {
  const dimensions: Dimension[] = [];
  const indices: bigint[] = [];
  let valid = true;

  for (let i = 0; i < count; i += 1) {
    const row = raw.dimensions[i] ?? EMPTY_DIMENSION;
    const lower = readField(row.lower, errors, { field: 'lower', dimension: i });
    const upper = readField(row.upper, errors, { field: 'upper', dimension: i });
    let boundsOk = lower !== null && upper !== null;

    if (lower !== null && upper !== null && upper < lower) {
      errors.push({ code: 'UPPER_LESS_THAN_LOWER', field: 'upper', dimension: i });
      boundsOk = false;
    }

    let index: bigint | null = 0n;
    if (withIndices) {
      index = readField(row.index, errors, { field: 'index', dimension: i });
      if (index !== null && boundsOk && lower !== null && upper !== null) {
        if (index < lower || index > upper) {
          errors.push({
            code: 'INDEX_OUT_OF_RANGE',
            field: 'index',
            dimension: i,
            params: { lower: lower.toString(), upper: upper.toString() },
          });
          index = null;
        }
      }
    }

    if (!boundsOk || index === null || lower === null || upper === null) {
      valid = false;
    } else {
      dimensions.push({ lower, upper });
      indices.push(index);
    }
  }

  return valid ? { dimensions, indices } : null;
}

export function validateElementCountInput(
  raw: RawElementCountInput,
): ValidationResult<ElementCountInput> {
  const errors: ArrayInputError[] = [];
  const count = readDimensionCount(raw.dimensionCount, errors);
  if (count === null) return { ok: false, errors };

  const read = readDimensions(raw, count, false, errors);
  if (!read) return { ok: false, errors };
  return { ok: true, value: { dimensions: read.dimensions } };
}

export function validateAddressInput(raw: RawAddressInput): ValidationResult<AddressInput> {
  const errors: ArrayInputError[] = [];
  const count = readDimensionCount(raw.dimensionCount, errors);

  const read = count === null ? null : readDimensions(raw, count, true, errors);

  const baseAddress = readField(raw.baseAddress, errors, { field: 'baseAddress' }, MAX_ADDRESS);
  if (baseAddress !== null && baseAddress < 0n) {
    errors.push({ code: 'NEGATIVE_BASE_ADDRESS', field: 'baseAddress' });
  }

  const elementSize = readField(raw.elementSize, errors, { field: 'elementSize' });
  if (elementSize !== null && elementSize <= 0n) {
    errors.push({ code: 'NONPOSITIVE_ELEMENT_SIZE', field: 'elementSize' });
  }

  if (
    errors.length > 0 ||
    !read ||
    baseAddress === null ||
    elementSize === null
  ) {
    return { ok: false, errors };
  }

  const value: AddressInput = {
    dimensions: read.dimensions,
    indices: read.indices,
    baseAddress,
    elementSize,
  };

  // Guard against address overflow before showing a result.
  const result = calculateAddress(value, raw.order);
  if (result.address > MAX_ADDRESS) {
    return {
      ok: false,
      errors: [{ code: 'ADDRESS_OVERFLOW', field: 'general', params: { max: MAX_ADDRESS.toString() } }],
    };
  }
  return { ok: true, value };
}
