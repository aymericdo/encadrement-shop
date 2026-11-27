import { describe, expect, it } from "vitest";
import { buildFiltersQuery, computeTotalPages } from "./params";
import { initialFilters } from "./filters";

describe("computeTotalPages", () => {
  it("convertit un total d'annonces en nombre de pages", () => {
    expect(computeTotalPages("36")).toBe(2);
    expect(computeTotalPages("40")).toBe(2);
    expect(computeTotalPages("41")).toBe(3);
    expect(computeTotalPages("1")).toBe(1);
  });

  it("renvoie 0 quand le total est absent ou invalide", () => {
    expect(computeTotalPages(null)).toBe(0);
    expect(computeTotalPages("")).toBe(0);
    expect(computeTotalPages("abc")).toBe(0);
    expect(computeTotalPages("0")).toBe(0);
  });
});

describe("buildFiltersQuery", () => {
  it("conserve un filtre à 0 (appartement)", () => {
    const query = buildFiltersQuery({ ...initialFilters, isHouseValue: 0 });

    expect(query).toContain("isHouseValue=0");
  });

  it("conserve isLegal=false", () => {
    const query = buildFiltersQuery({ ...initialFilters, isLegal: false });

    expect(query).toContain("isLegal=false");
  });

  it("renomme cityValue en cityValue2", () => {
    const query = buildFiltersQuery({ ...initialFilters, cityValue: "lyon" });

    expect(query).toContain("cityValue2=lyon");
    expect(query).not.toContain("cityValue=lyon");
  });

  it("joint les bornes des plages", () => {
    expect(buildFiltersQuery({ surfaceValue: [9, 100] })).toBe("surfaceValue=9,100");
  });

  it("ignore les filtres vides", () => {
    expect(buildFiltersQuery({ ...initialFilters })).toBe(
      "furnishedValue=all&cityValue2=all&isLegal=true"
    );
  });
});
