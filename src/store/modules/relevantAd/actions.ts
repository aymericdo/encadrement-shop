import { ActionTree, Commit, Dispatch } from "vuex";
import { FilterState, RelevantAdState } from "./state-types";
import { domain } from "@/helper/config";
import { RelevantAdActionTypes } from "./action-types";
import { RelevantAdMutationType } from "./mutation-types";
import { RootState } from "@/store/types";
import { RelevantAd } from "@/store/modules/relevantAd/interfaces";
import { buildFiltersQuery, computeTotalPages, PER_PAGE } from "./params";

interface CallbackSkeleton {
  (payload: RelevantAd[]): void;
}

// identifie la requête la plus récente : les réponses obsolètes sont ignorées
let latestRequestId = 0;

const fetchData = async (
  payload: {
    page?: number;
    filters: FilterState;
  },
  commit: Commit,
  callback: CallbackSkeleton
) => {
  const page = payload.page && payload.page > 0 ? payload.page : 0;
  const filters = { ...payload.filters };

  if (filters.isLegal) {
    delete filters.exceedingValue;
  }

  const query = buildFiltersQuery(filters);
  const requestId = ++latestRequestId;

  commit(RelevantAdMutationType.StartLoading);

  try {
    // délai volontaire pour laisser le loader s'afficher
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (requestId !== latestRequestId) return;

    const response = await fetch(
      `${domain}shop?page=${page}&perPage=${PER_PAGE}&${query}`
    );

    if (!response.ok) {
      throw new Error(`Réponse inattendue de l'API (${response.status})`);
    }

    const ads: unknown = await response.json();

    if (!Array.isArray(ads)) {
      throw new TypeError("L'API n'a pas renvoyé une liste d'annonces");
    }

    if (requestId !== latestRequestId) return;

    commit(
      RelevantAdMutationType.SetTotalPages,
      computeTotalPages(response.headers.get("x-total-count"))
    );
    callback(ads as RelevantAd[]);
  } catch (error) {
    console.error(error);

    if (requestId === latestRequestId) {
      commit(RelevantAdMutationType.AddError);
    }
  } finally {
    if (requestId === latestRequestId) {
      commit(RelevantAdMutationType.StopLoading);
    }
  }
};

type RelevantAdGetters = {
  getIsMapMode: boolean;
  getCurrentPage: number;
  getTotalPages: number | null;
  getCurrentFilters: FilterState;
};

const fetchDataUntilTheEnd = (
  getters: RelevantAdGetters,
  dispatch: Dispatch
) => {
  if (
    getters.getIsMapMode &&
    getters.getCurrentPage + 1 < (getters.getTotalPages ?? 0)
  ) {
    if (getters.getCurrentFilters.cityValue === 'all' &&
      getters.getCurrentPage < 5) { 
      dispatch(RelevantAdActionTypes.SetNewPage, {
        page: getters.getCurrentPage + 1,
      });
    }
  }
};

const fetchCities = async (commit: Commit) => {
  try {
    const response = await fetch(`${domain}cities/list?includeFake=true`);

    const payload: RelevantAd[] = await response.json();
    commit(RelevantAdMutationType.SetCities, payload);
  } catch (err) {
    console.error(err);
  }
};

export const actions: ActionTree<RelevantAdState, RootState> = {
  async [RelevantAdActionTypes.SetNewFilters](
    { commit, getters, dispatch },
    payload: {
      filters: FilterState;
    }
  ) {
    commit(RelevantAdMutationType.SetFilters, payload.filters);

    fetchData({ filters: getters.getCurrentFilters }, commit, (payload: RelevantAd[]) => {
      fetchDataUntilTheEnd(getters, dispatch);
      commit(RelevantAdMutationType.SetRelevantAds, payload);
    });
  },
  async [RelevantAdActionTypes.SetNewPage](
    { commit, getters, dispatch },
    payload: {
      page: number;
    }
  ) {
    const options = {
      page: payload.page,
      filters: getters.getCurrentFilters,
    };

    fetchData(options, commit, (payload: RelevantAd[]) => {
      commit(RelevantAdMutationType.AddRelevantAds, payload);
      commit(RelevantAdMutationType.IncrementPage);
      fetchDataUntilTheEnd(getters, dispatch);
    });
  },
  async [RelevantAdActionTypes.SetDarkMode]({ commit, getters, dispatch }) {
    commit(RelevantAdMutationType.SetDarkMode);
    const options = {
      filters: getters.getCurrentFilters,
    };
    fetchData(options, commit, (payload: RelevantAd[]) => {
      fetchDataUntilTheEnd(getters, dispatch);
      commit(RelevantAdMutationType.SetRelevantAds, payload);
    });
  },
  async [RelevantAdActionTypes.SetLegalMode]({ commit, getters, dispatch }) {
    commit(RelevantAdMutationType.SetLegalMode);
    const options = {
      filters: getters.getCurrentFilters,
    };
    fetchData(options, commit, (payload: RelevantAd[]) => {
      fetchDataUntilTheEnd(getters, dispatch);
      commit(RelevantAdMutationType.SetRelevantAds, payload);
    });
  },
  async [RelevantAdActionTypes.SetDefaultFilter](
    { commit },
    payload: FilterState
  ) {
    commit(RelevantAdMutationType.SetDefaultFilter, payload);
  },
  async [RelevantAdActionTypes.SetMapMode](
    { commit, getters, dispatch },
    payload: boolean
  ) {
    commit(RelevantAdMutationType.SetMapMode, payload);
    fetchDataUntilTheEnd(getters, dispatch);
  },
  async [RelevantAdActionTypes.FetchingCities]({ commit }) {
    fetchCities(commit);
  },
};
