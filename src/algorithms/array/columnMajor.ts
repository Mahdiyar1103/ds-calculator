import type { AddressInput, AddressResult } from '../../types/array';
import { buildAddressResult } from './address';

/**
 * Column-Major order: the FIRST index varies fastest.
 *   Offset = (i1-L1) + (i2-L2)×N1 + (i3-L3)×N1×N2 + … + (in-Ln)×N1×…×N(n-1)
 */
export function calculateColumnMajorAddress(input: AddressInput): AddressResult {
  return buildAddressResult(input, 'column');
}
