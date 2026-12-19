import { ValueTransformer } from 'typeorm';

/**
 * MySQL BIGINT columns are returned as strings by the driver. FINBISKU IDs and
 * rupiah amounts fit safely in JavaScript numbers (<= 1e12), so expose them as
 * numbers to keep the Laravel API contract.
 */
export const bigintTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | number | null | undefined) =>
    value === null || value === undefined ? null : Number(value),
};
