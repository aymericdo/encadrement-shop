import { GetterTree } from "vuex";
import { CityElement, FilterState, RelevantAdState } from "./state-types";
import { RelevantAd } from "@/store/modules/relevantAd/interfaces";
import { RootState } from "@/store/types";
import { cloneFilters } from "./filters";

const RANGE_FILTER_KEYS: (keyof FilterState)[] = [
  "surfaceValue",
  "roomValue",
  "priceValue",
  "exceedingValue",
];

// les plages supprimées (changement de mode) valent une plage vide
const isSameFilterValue = (
  key: keyof FilterState,
  a: unknown,
  b: unknown
): boolean => {
  if (RANGE_FILTER_KEYS.includes(key)) {
    const left = Array.isArray(a) ? a : [];
    const right = Array.isArray(b) ? b : [];

    return (
      left.length === right.length &&
      left.every((value, index) => value === right[index])
    );
  }

  return a === b;
};

export const getters: GetterTree<RelevantAdState, RootState> = {
  getRelevantAds(state: RelevantAdState): RelevantAd[] {
    const { relevantAdList } = state;
    return relevantAdList;
  },
  getCurrentPage(state: RelevantAdState): number {
    const { currentPage } = state;
    return currentPage;
  },
  getCurrentFilters(state: RelevantAdState): FilterState {
    return cloneFilters(state.currentFilters);
  },
  getIsLoading(state: RelevantAdState): boolean {
    const { loading } = state;
    return loading;
  },
  getIsDarkMode(state: RelevantAdState): boolean {
    const isDarkMode = state.currentFilters.isLegal === false;
    return isDarkMode;
  },
  getIsMapMode(state: RelevantAdState): boolean {
    const isMapMode = state.mapMode;
    return isMapMode;
  },
  getTotalPages(state: RelevantAdState): number | null {
    const { totalPages } = state;
    return totalPages;
  },
  getCities(state: RelevantAdState): { [city: string]: CityElement } | null {
    const { cities } = state;
    return cities;
  },
  getCoordinatesByMainCity(state: RelevantAdState): { [city: string]: [number, number] } {
    if (!state.cities) return {};
    return Object.keys(state.cities).reduce((prev: { [city: string]: [number, number] }, city: string) => {
      prev[city] = state.cities![city].coordinates;

      return prev;
    }, {} as { [city: string]: [number, number] });
  },
  getMainCities(state: RelevantAdState): string[] {
    if (!state.cities) return [];
    return Object.values(state.cities).reduce((prev, city: CityElement) => {
      if (prev.includes(city.mainCity)) return prev;

      prev.push(city.mainCity);

      return prev;
    }, [] as string[]);
  },
  getFiltersCount(state: RelevantAdState): number {
    const { currentFilters, initialFilters } = state;

    return (Object.keys(initialFilters) as (keyof FilterState)[]).filter(
      (key) => !isSameFilterValue(key, currentFilters[key], initialFilters[key])
    ).length;
  },
};
