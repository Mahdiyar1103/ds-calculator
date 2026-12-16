import type { AddressInput, AddressResult } from '../../types/array';
import { buildAddressResult } from './address';

/**
 * Row-Major order: the LAST index varies fastest.
 *   Offset = (i1-L1)×N2×N3×…×Nn + (i2-L2)×N3×…×Nn + … + (in-Ln)
 */
export function calculateRowMajorAddress(input: AddressInput): AddressResult {
  return buildAddressResult(input, 'row');
}
