import type { FilterState } from "./state-types";

export const initialFilters: FilterState = {
  surfaceValue: [],
  roomValue: [],
  priceValue: [],
  exceedingValue: [],
  furnishedValue: "all",
  cityValue: "all",
  isHouseValue: null,
  isLegal: true,
};

export const cloneFilters = (filters: FilterState): FilterState => ({
  ...filters,
  surfaceValue: [...filters.surfaceValue],
  roomValue: [...filters.roomValue],
  priceValue: [...filters.priceValue],
  exceedingValue: filters.exceedingValue ? [...filters.exceedingValue] : [],
});
