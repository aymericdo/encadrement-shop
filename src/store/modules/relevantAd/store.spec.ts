import { createStore } from "vuex";
import { describe, expect, it } from "vitest";
import { relevantAd } from "./state";
import { initialFilters } from "./filters";
import type { RootState } from "@/store/types";
import type { RelevantAdState } from "./state-types";

type TestRootState = RootState & { relevantAd: RelevantAdState };

const createTestStore = () =>
  createStore<TestRootState>({ modules: { relevantAd } });

describe("store relevantAd", () => {
  it("normalise les plages en pleine échelle", () => {
    const store = createTestStore();

    store.commit("relevantAd/SET_FILTERS", {
      ...initialFilters,
      surfaceValue: [9, 100],
      priceValue: [400, 900],
    });

    expect(store.state.relevantAd.currentFilters.surfaceValue).toEqual([]);
    expect(store.state.relevantAd.currentFilters.priceValue).toEqual([400, 900]);
  });

  it("conserve le mode courant (conforme/sombre) quand on applique des filtres", () => {
    const store = createTestStore();

    store.commit("relevantAd/SET_DARK_MODE");
    store.commit("relevantAd/SET_FILTERS", initialFilters);

    expect(store.state.relevantAd.currentFilters.isLegal).toBe(false);
  });

  it("renvoie une copie des filtres courants", () => {
    const store = createTestStore();

    store.commit("relevantAd/SET_FILTERS", {
      ...initialFilters,
      priceValue: [400, 900],
    });

    const filters = store.getters["relevantAd/getCurrentFilters"];
    filters.priceValue.push(1200);

    expect(store.state.relevantAd.currentFilters.priceValue).toEqual([400, 900]);
  });

  it("compte les filtres réellement modifiés", () => {
    const store = createTestStore();

    expect(store.getters["relevantAd/getFiltersCount"]).toBe(0);

    store.commit("relevantAd/SET_FILTERS", {
      ...initialFilters,
      priceValue: [400, 900],
    });

    expect(store.getters["relevantAd/getFiltersCount"]).toBe(1);
  });

  it("ne compte pas de filtre fantôme après un changement de mode", () => {
    const store = createTestStore();

    store.commit("relevantAd/SET_DARK_MODE");
    expect(store.getters["relevantAd/getFiltersCount"]).toBe(0);

    store.commit("relevantAd/SET_LEGAL_MODE");
    expect(store.getters["relevantAd/getFiltersCount"]).toBe(0);
  });

  it("ignore les clés inconnues du state", () => {
    const store = createTestStore();

    store.commit("relevantAd/SET_FILTERS", {
      ...initialFilters,
      houseValue: "1",
    } as RelevantAdState["currentFilters"]);

    expect(store.getters["relevantAd/getFiltersCount"]).toBe(0);
  });
});
