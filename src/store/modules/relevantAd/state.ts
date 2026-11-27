import { Module } from "vuex";
import { getters } from "./getters";
import { actions } from "./actions";
import { mutations } from "./mutations";
import { RelevantAdState } from "./state-types";
import { RootState } from "@/store/types";
import { cloneFilters, initialFilters } from "./filters";

export { initialFilters };

export const createState = (): RelevantAdState => ({
  relevantAdList: [],
  loading: false,
  error: false,
  mapMode: false,
  currentPage: 0,
  initialFilters: cloneFilters(initialFilters),
  currentFilters: cloneFilters(initialFilters),
  totalPages: null,
  cities: null,
});

const namespaced = true;

export const relevantAd: Module<RelevantAdState, RootState> = {
  namespaced,
  state: createState,
  getters,
  actions,
  mutations,
};
