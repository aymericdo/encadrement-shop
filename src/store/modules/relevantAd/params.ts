import type { FilterState } from "./state-types";

export const PER_PAGE = 20;

export const computeTotalPages = (totalCount: string | null): number => {
  const count = parseInt(totalCount ?? "", 10);

  return Number.isFinite(count) && count > 0 ? Math.ceil(count / PER_PAGE) : 0;
};

// le backend attend cityValue2, le reste des clés est transmis tel quel
const QUERY_KEYS: Partial<Record<keyof FilterState, string>> = {
  cityValue: "cityValue2",
};

export const buildFiltersQuery = (filters: Partial<FilterState>): string =>
  Object.entries(filters)
    .flatMap(([key, value]) => {
      const queryKey = QUERY_KEYS[key as keyof FilterState] ?? key;

      if (value === undefined || value === null || value === "") return [];
      if (Array.isArray(value)) {
        return value.length ? [`${queryKey}=${value.join(",")}`] : [];
      }

      return [`${queryKey}=${value}`];
    })
    .join("&");
