<template>
  <div class="home">
    <Menu></Menu>
    <div class="title ml-12">
      <h3>
        La sélection d'annonces
        <span v-if="isDarkMode" class="non">non </span>conformes de l'extension
        <a class="link" href="https://encadrement-loyers.fr">Encadrement</a>
      </h3>
    </div>
    <div v-if="isMounted" class="menu-filters flex space-x-4 flex-wrap items-center mt-2 ml-12 justify-evenly md:justify-start">
      <Dropfilters
        :options="filtersOptions"
        :filtersCount="filtersCount"
        @on-submit="changeFilters($event)"
        @on-reset="changeFilters(null)"
      />
      <div class="py-4 flex flex-col space-y-2 flex-wrap items-center md:flex-row md:space-y-0 md:space-x-2 md:justify-start">
        <div class="dark-toggle">
          <Toggle
            @change="handleDarkToggle"
            :value="isDarkMode"
            offLabel="Conforme"
            onLabel="Non conforme"
          />
        </div>
        <div class="map-toggle">
          <Toggle
            @change="handleMapToggle"
            :value="isMapMode"
            offLabel="Liste"
            onLabel="Carte"
          />
        </div>
      </div>
    </div>
    <router-view />
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref, watchEffect } from "vue";
  import Menu from "@/components/menu/Menu.vue";
  import Dropfilters from "@/components/DropfiltersItem.vue";
  import { initialFilters } from "@/store/modules/relevantAd/state";
  import { RelevantAdActionTypes } from "@/store/modules/relevantAd/action-types";
  import type { FilterState } from "@/store/modules/relevantAd/state-types";
  import { useStore } from "vuex";
  import { useRoute } from "vue-router";
  import type { LocationQuery } from "vue-router";
  import Toggle from '@vueform/toggle'
  import router from "@/router";

  import "@vueform/toggle/themes/default.css";

  const namespace = "relevantAd";

  const RANGE_QUERY_KEYS = ["surfaceValue", "roomValue", "priceValue", "exceedingValue"] as const;

  const store = useStore();
  const route = useRoute();

  const isMounted = ref(false);

  const isDarkMode = computed(
    () => store.getters[`relevantAd/getIsDarkMode`]
  );

  const isMapMode = computed(() => store.getters[`relevantAd/getIsMapMode`]);

  const filtersOptions = computed<FilterState>(
    () => store.getters[`${namespace}/getCurrentFilters`]
  );

  const filtersCount = computed(
    () => store.getters[`${namespace}/getFiltersCount`]
  );

  const normalizedQuery = (query: Record<string, unknown>): string =>
    JSON.stringify(
      Object.entries(query)
        .flatMap(([key, value]) => {
          if (value === null || value === undefined || value === "") return [];

          const values = (Array.isArray(value) ? value : [value]).map(String);

          return values.length ? [[key, values.join(",")] as [string, string]] : [];
        })
        .sort(([a], [b]) => a.localeCompare(b))
    );

  watchEffect(
    () => {
      const { isLegal, ...query } = filtersOptions.value;
      const isDark = isLegal === false;
      const name = isDark
        ? (isMapMode.value ? "DarkMap" : "DarkList")
        : (isMapMode.value ? "HomeMap" : "HomeList");

      // évite les navigations redondantes et ne pollue pas l'historique
      if (
        route.name?.toString() === name &&
        normalizedQuery(route.query) === normalizedQuery(query)
      ) {
        return;
      }

      router.replace({ name, query });
    },
    {
      flush: "post",
    }
  );

  const parseQueryFilters = (query: LocationQuery): Partial<FilterState> =>
    Object.entries(query).reduce<Partial<FilterState>>((filters, [key, value]) => {
      if (value === null || value === undefined) return filters;

      if ((RANGE_QUERY_KEYS as readonly string[]).includes(key)) {
        const values = (Array.isArray(value) ? value : [value])
          .map((item) => Number(item))
          .filter((item) => Number.isFinite(item));

        filters[key as (typeof RANGE_QUERY_KEYS)[number]] = values;
      } else if (key === "isHouseValue") {
        const isHouse = Number(value);
        filters.isHouseValue = Number.isFinite(isHouse) ? isHouse : null;
      } else if (key === "furnishedValue" || key === "cityValue") {
        filters[key] = String(value);
      }

      return filters;
    }, {});

  onMounted(() => {
    store.dispatch(`${namespace}/${RelevantAdActionTypes.FetchingCities}`);

    if (Object.keys(route.query).length > 0) {
      store.dispatch(
        `${namespace}/${RelevantAdActionTypes.SetDefaultFilter}`,
        parseQueryFilters(route.query),
      );
    }

    if (route.name?.toString().includes("Dark")) {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetDarkMode}`);
    } else {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetLegalMode}`);
    }

    if (route.name === "HomeMap" || route.name === "DarkMap") {
      store.dispatch(
        `${namespace}/${RelevantAdActionTypes.SetMapMode}`,
        true
      );
    }

    isMounted.value = true;
  });

  const handleDarkToggle = (event: boolean) => {
    if (event) {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetDarkMode}`);
    } else {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetLegalMode}`);
    }
  };

  const handleMapToggle = (event: boolean) => {
    store.dispatch(`${namespace}/${RelevantAdActionTypes.SetMapMode}`, event);
  };

  const changeFilters = (
    filtersOptions: Partial<FilterState> | null
  ) => {
    if (filtersOptions) {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetNewFilters}`, {
        filters: {
          ...filtersOptions,
          isLegal: !isDarkMode.value,
        },
      });
    } else {
      store.dispatch(`${namespace}/${RelevantAdActionTypes.SetNewFilters}`, {
        filters: initialFilters,
      });
    }
  };
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables.scss" as *;

.home {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.title > h3 {
  margin-top: 1.5rem;

  & > .non {
    font-weight: 500;
    color: red;
  }

  & > .link {
    cursor: pointer;
    text-decoration: none;
    color: inherit;
    text-shadow: 1px 1px $yellow;
  }

  & > .link:hover {
    text-shadow: 2px 2px $yellow;
  }
}

.menu-filters {
  .map-toggle,
  .dark-toggle {
    ::v-deep(.toggle-container) {
      &:focus {
        box-shadow: 0 0 0 var(--toggle-ring-width, 3px)
          var(--toggle-ring-color, rgba($yellow, 0.188));
      }
    }

    ::v-deep(.toggle) {
      font-weight: 500;
      border-color: black;

      &.toggle-off {
        background: white;

        .toggle-handle-off {
          background: $yellow;
        }
      }
    }
  }

  .map-toggle {
    ::v-deep(.toggle) {
      padding: 0 2rem 0 1.25rem;

      &.toggle-on {
        background: $yellow;
      }
    }
  }

  .dark-toggle {
    ::v-deep(.toggle) {
      padding: 0 5rem 0 1.25rem;
      &.toggle-on {
        background: red;
      }
    }
  }
}
</style>
