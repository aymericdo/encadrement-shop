import type { FilterState } from "./state-types";

export const RANGE_LIMITS = {
  surfaceValue: [9, 100],
  roomValue: [1, 6],
  priceValue: [200, 3500],
  exceedingValue: [0, 800],
} satisfies Record<string, [number, number]>;

export const isFullRange = (value: number[] | undefined, limits: number[]): boolean =>
  value?.length === 2 && value[0] === limits[0] && value[1] === limits[1];

const normalizeRange = (value: number[] | undefined, limits: number[]): number[] =>
  value?.length && !isFullRange(value, limits) ? value : [];

export const normalizeRangeFilters = (filters: Partial<FilterState>) => ({
  surfaceValue: normalizeRange(filters.surfaceValue, RANGE_LIMITS.surfaceValue),
  roomValue: normalizeRange(filters.roomValue, RANGE_LIMITS.roomValue),
  priceValue: normalizeRange(filters.priceValue, RANGE_LIMITS.priceValue),
  exceedingValue: normalizeRange(filters.exceedingValue, RANGE_LIMITS.exceedingValue),
});
