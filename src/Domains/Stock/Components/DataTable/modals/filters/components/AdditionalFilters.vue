<template>
  <div class="filter-group additional-filters-section">
    <div class="filters-grid">
      <!-- Первая колонка: фильтры типов -->
      <div class="filter-group">
        <div class="filter-group-title">Параметры двигателя</div>
        <v-select
            v-for="filter in engineFilters"
            :key="filter.name"
            v-model="filterValues[filter.name]"
            :items="searchService.filterItems(filterItems[`${filter.name}Items`] || [], filter.name)"
            :label="filter.label"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            class="mb-2"
            hide-details
            :loading="isLoading[filter.loadingKey]"
            @input="val => handleFilterInput(filter.name, val)"
            @click:clear="() => handleClear(filter.name)"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField :filter-name="filter.name" />
          </template>
        </v-select>
      </div>

      <!-- Вторая колонка: тип привода и топливо -->
      <div class="filter-group">
        <div class="filter-group-title">Технические параметры</div>
        <v-select
            v-for="filter in technicalFilters"
            :key="filter.name"
            v-model="filterValues[filter.name]"
            :items="searchService.filterItems(filterItems[`${filter.name}Items`] || [], filter.name)"
            :label="filter.label"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            :class="{ 'mb-2': !filter.isLast }"
            hide-details
            :loading="isLoading[filter.loadingKey]"
            @input="val => handleFilterInput(filter.name, val)"
            @click:clear="() => handleClear(filter.name)"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField :filter-name="filter.name" />
          </template>
        </v-select>
      </div>

      <!-- Третья колонка: ответственные и другие параметры -->
      <div class="filter-group">
        <div class="filter-group-title">Ответственные лица и локация</div>

        <v-select
            v-for="filter in responsibleFilters"
            :key="filter.name"
            v-model="filterValues[filter.name]"
            :items="searchService.filterItems(filterItems[`${filter.name}Items`] || [], filter.name)"
            :label="filter.label"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            class="mb-2"
            hide-details
            :loading="isLoading[filter.loadingKey]"
            @input="val => handleFilterInput(filter.name, val)"
            @click:clear="() => handleClear(filter.name)"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField :filter-name="filter.name" />
          </template>
        </v-select>

        <v-select
            v-model="filterValues.region"
            :items="searchService.filterItems(filterItems.regionItems || [], 'region')"
            label="Город"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            class="mb-2"
            hide-details
            :loading="isLoading.regions"
            @input="val => handleFilterInput('region', val)"
            @click:clear="() => handleClear('region')"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField filter-name="region" />
          </template>
        </v-select>

        <v-select
            v-model="filterValues.address"
            :items="searchService.filterItems(filterItems.addressItems || [], 'address')"
            label="Адрес стоянки"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            class="mb-2"
            hide-details
            :loading="isLoading.addresses"
            @input="val => handleFilterInput('address', val)"
            @click:clear="() => handleClear('address')"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField filter-name="address" />
          </template>
        </v-select>

        <v-select
            v-model="filterValues.registrationStatus"
            :items="searchService.filterItems(filterItems.registrationStatusItems || [], 'registrationStatus')"
            label="Статус постановки на учет"
            multiple
            chips
            deletable-chips
            clearable
            density="comfortable"
            hide-details
            :loading="isLoading.registrationStatus"
            @input="val => handleFilterInput('registrationStatus', val)"
            @click:clear="() => handleClear('registrationStatus')"
            item-title="text"
            item-value="value"
        >
          <template v-slot:prepend-item>
            <SelectSearchField filter-name="registrationStatus" />
          </template>
        </v-select>
      </div>
      <div class="filter-group">
        <div class="filter-group-title">Дополнительные характеристики</div>
          <v-select
            v-model="filterValues.taxi"
            :items="filterItems.taxiItems"
            label="Такси"
            clearable
            density="comfortable"
            hide-details
            class="mb-2"
            item-title="text"
            item-value="value"
            @input="val => handleFilterInput('taxi', val)"
            @click:clear="() => handleClear('taxi')"
          />
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, provide, reactive, watch } from 'vue';
import { useAdditionalFilters } from '@/composables/Filters/useAdditionalFilters';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';

const props = defineProps({
  filters: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:filter', 'validation-changed', 'clear-filter']);

const taxiItems = [
  { text: 'Да', value: 'true' },
  { text: 'Нет', value: 'false' },
];

const filterNames = [
  'wheelFormula',
  'transmissionType',
  'driveUnit',
  'fuelType',
  'keysCount',
  'responsible',
  'lessor',
  'lessee',
  'engineType',
  'region',
  'address',
  'registrationStatus',
  'taxi',
];

const searchService = new SelectSearchService(filterNames);
const searchValues = searchService.getSearchValues();

provide('searchService', searchService);
provide('searchValues', searchValues);

const {
  isLoading,
  engineTypeItems,
  wheelFormulaItems,
  transmissionTypeItems,
  driveUnitItems,
  responsibleItems,
  lessorItems,
  lesseeItems,
  keysCountItems,
  fuelTypeItems,
  regionItems,
  addressItems,
  registrationStatusItems,
  engineType,
  wheelFormula,
  transmissionType,
  driveUnit,
  responsible,
  lessor,
  lessee,
  keysCount,
  fuelType,
  region,
  address,
  registrationStatus,
  taxi,
  loadFilterData,
  applyAdditionalFilters,
  resetAdditionalFilters,
  countActiveFilters,
} = useAdditionalFilters(props.filters, emit);

const filterValues = reactive({
  engineType,
  wheelFormula,
  transmissionType,
  driveUnit,
  responsible,
  lessor,
  lessee,
  keysCount,
  fuelType,
  region,
  address,
  registrationStatus,
  taxi,
});

const filterItems = reactive({
  engineTypeItems,
  wheelFormulaItems,
  transmissionTypeItems,
  driveUnitItems,
  responsibleItems,
  lessorItems,
  lesseeItems,
  keysCountItems,
  fuelTypeItems,
  regionItems,
  addressItems,
  registrationStatusItems,
  taxiItems,
});

const engineFilters = computed(() => [
  { name: 'wheelFormula', label: 'Колесная формула', loadingKey: 'wheelFormulas' },
  {
    name: 'transmissionType',
    label: 'Тип коробки передач',
    loadingKey: 'transmissionTypes',
    isLast: true,
  },
]);

const technicalFilters = computed(() => [
  { name: 'driveUnit', label: 'Привод', loadingKey: 'driveUnits' },
  { name: 'fuelType', label: 'Тип двигателя', loadingKey: 'fuelTypes' },
  { name: 'keysCount', label: 'Кол-во ключей', loadingKey: 'keysCount', isLast: true },
]);

const responsibleFilters = computed(() => [
  { name: 'responsible', label: 'Ответственный', loadingKey: 'responsibles' },
  { name: 'lessor', label: 'Лизингодатель', loadingKey: 'lessors' },
  { name: 'lessee', label: 'Лизингополучатель', loadingKey: 'lessees' },
]);

const handleFilterInput = (filterName: string, value: any) => {
  (filterValues as any)[filterName] = value;
  (props.filters as any)[filterName] = value;
  emit('update:filter', filterName, value);
};

const handleClear = (filterName: string) => {
  if (filterName === 'taxi') {
    (filterValues as any)[filterName] = null;
    (props.filters as any)[filterName] = null;
  } else {
    (filterValues as any)[filterName] = [];
    (props.filters as any)[filterName] = [];
  }
  searchService.clearSearch(filterName);
  emit('clear-filter', filterName);
};

const overriddenResetAdditionalFilters = () => {
  Object.keys(filterValues).forEach(key => {
    if (key === 'taxi') {
      (filterValues as any)[key] = null;
      (props.filters as any)[key] = null;
    } else {
      (filterValues as any)[key] = [];
      (props.filters as any)[key] = [];
    }
  });
  searchService.clearAllSearches();
  resetAdditionalFilters();

  Object.keys(filterValues).forEach(key => {
    const resetValue = key === 'taxi' ? null : [];
    emit('update:filter', key, resetValue);
  });
};

const overriddenApplyAdditionalFilters = () => {
  Object.keys(filterValues).forEach(key => {
    (props.filters as any)[key] = (filterValues as any)[key];
    emit('update:filter', key, (filterValues as any)[key]);
  });
  applyAdditionalFilters();
};

watch(
  () => props.filters,
  newFilters => {
    if (newFilters) {
      Object.keys(filterValues).forEach(key => {
        if (newFilters[key] !== undefined) {
          const defaultValue = key === 'taxi' ? null : [];
          filterValues[key] = newFilters[key] || defaultValue;
        }
      });
    }
  },
  { deep: true }
);

onMounted(() => {
  loadFilterData();

  Object.keys(filterValues).forEach(key => {
    if (props.filters[key] !== undefined) {
      const defaultValue = key === 'taxi' ? null : [];
      filterValues[key] = props.filters[key] || defaultValue;
    }
  });
});

defineExpose({
  applyAdditionalFilters: overriddenApplyAdditionalFilters,
  resetAdditionalFilters: overriddenResetAdditionalFilters,
  countActiveFilters: () => {
    const baseCount = countActiveFilters();
    return baseCount;
  },
});
</script>