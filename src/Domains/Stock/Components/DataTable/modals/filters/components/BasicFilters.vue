<template>
  <div class="filters-grid">
    <!-- Основные параметры -->
    <MainParametersFilter
      :filters="filters"
      @update:filter="(type, value) => emit('update:filter', type, value)"
      @clear-filter="type => emit('clear-filter', type)"
    />

    <!-- Параметры ТС -->
    <div class="filter-group">
      <div class="filter-group-title">Параметры ТС</div>
      <v-select
        v-model="filters.vehicleType"
        :items="getFilteredItems('vehicleType', store.vehicleTypeItems || [])"
        label="Тип ТС"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        class="mb-2"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('vehicleType', value)"
        @click:clear="() => handleClearFilter('vehicleType')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="vehicleType" />
        </template>
      </v-select>
      <v-select
        v-model="filters.vehicleKind"
        :items="getFilteredItems('vehicleKind', store.vehicleKindItems || [])"
        label="Вид ТС"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        class="mb-2"
        :disabled="isVehicleKindDisabled"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('vehicleKind', value)"
        @click:clear="() => handleClearFilter('vehicleKind')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="vehicleKind" />
        </template>
      </v-select>
      <v-select
        v-model="filters.vehicleSubKind"
        :items="getFilteredItems('vehicleSubKind', store.vehicleSubKindItems || [])"
        label="Подвид ТС"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        :disabled="isVehicleSubKindDisabled"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('vehicleSubKind', value)"
        @click:clear="() => handleClearFilter('vehicleSubKind')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="vehicleSubKind" />
        </template>
      </v-select>
    </div>

    <!-- Параметры модели -->
    <div class="filter-group">
      <div class="filter-group-title">Параметры модели</div>
      <v-select
        v-model="filters.brand"
        :items="getFilteredItems('brand', store.brandItems || [])"
        label="Бренд"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        class="mb-2"
        :disabled="(store.brandItems || []).length === 0"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('brand', value)"
        @click:clear="() => handleClearFilter('brand')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="brand" />
        </template>
      </v-select>
      <v-select
        v-model="filters.model"
        :items="getFilteredItems('model', store.modelItems || [])"
        label="Модель"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        class="mb-2"
        :disabled="!filters.brand?.length"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('model', value)"
        @click:clear="() => handleClearFilter('model')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="model" />
        </template>
      </v-select>
      <v-select
        v-model="filters.equipment"
        :items="getFilteredItems('equipment', store.equipmentItems || [])"
        label="Комплектация"
        multiple
        chips
        deletable-chips
        clearable
        density="comfortable"
        hide-details
        :disabled="!filters.model?.length"
        item-title="text"
        item-value="value"
        @input="value => handleFilterInput('equipment', value)"
        @click:clear="() => handleClearFilter('equipment')"
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="equipment" />
        </template>
      </v-select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, watch } from 'vue';
import { useVehicleFiltersStore } from '@/Domains/Stock/Stores/vehicleFiltersStore';
import { useFilterDependencies } from '@/composables/Filters/useFilterDependencies';
import { useErrorHandler } from '@/composables/ErrorJobers/useErrorHandler';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';
import MainParametersFilter from './BasicCompomponents/MainParametersFilter.vue';

const props = defineProps({
  filters: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:filter', 'clear-filter']);

const store = useVehicleFiltersStore();
const { handleAsync } = useErrorHandler({ logPrefix: '🚗' });
const { clearDependentFields } = useFilterDependencies();

const filterNames = [
  'status',
  'liquidity',
  'vehicleType',
  'vehicleKind',
  'vehicleSubKind',
  'brand',
  'model',
  'equipment',
  'includeTags',
  'excludeTags',
];

const searchService = new SelectSearchService(filterNames);
const searchValues = searchService.getSearchValues();

provide('searchService', searchService);
provide('searchValues', searchValues);

const isVehicleKindDisabled = computed(
  () => props.filters.vehicleType?.length > 1 || !props.filters.vehicleType?.length
);

const isVehicleSubKindDisabled = computed(
  () => props.filters.vehicleKind?.length > 1 || !props.filters.vehicleKind?.length
);

const getFilteredItems = (filterName, items) => {
  const searchQuery = searchValues[filterName]?.toLowerCase() || '';

  if (!searchQuery) return items;

  return items.filter(item => {
    const itemText = (item.text || '').toLowerCase();
    return itemText.includes(searchQuery);
  });
};

const handleFilterInput = async (filterType: string, value: any) => {
  props.filters[filterType] = value;
  emit('update:filter', filterType, value);

  if (!value?.length) {
    clearDependentFields(filterType, props.filters);
    return;
  }

  switch (filterType) {
    case 'vehicleType':
      await handleAsync(
        () => store.handleVehicleTypeChange(value),
        'загрузка зависимостей для типа ТС'
      );
      break;
    case 'vehicleKind':
      await handleAsync(
        () => store.handleVehicleKindChange(value),
        'загрузка зависимостей для вида ТС'
      );
      break;
    case 'vehicleSubKind':
      await handleAsync(async () => {
        await store.loadBrands({ types: value });
      }, 'загрузка брендов после изменения подвида ТС');
      break;
    case 'brand':
      await handleAsync(() => store.loadModels(value), 'загрузка моделей');
      break;
    case 'model':
      await handleAsync(() => store.loadEquipments(value), 'загрузка комплектаций');
      break;
  }
};

const handleClearFilter = (filterType: string) => {
  searchService.clearSearch(filterType);
  emit('clear-filter', filterType);
};

const createFilterWatcher = (
  filterPath: string,
  handler: (values: string[]) => Promise<void>,
  description: string
) => {
  watch(
    () => props.filters[filterPath],
    async newValues => {
      if (!newValues?.length) return;

      await handleAsync(async () => {
        await handler(newValues);
        clearDependentFields(filterPath, props.filters);
      }, description);
    }
  );
};

createFilterWatcher('vehicleType', store.handleVehicleTypeChange, 'обработка изменения типа ТС');
createFilterWatcher('vehicleKind', store.handleVehicleKindChange, 'обработка изменения вида ТС');
createFilterWatcher(
  'vehicleSubKind',
  subkinds => store.loadBrands({ types: subkinds }),
  'загрузка брендов'
);
createFilterWatcher('brand', store.loadModels, 'загрузка моделей');
createFilterWatcher('model', store.loadEquipments, 'загрузка комплектаций');

for (const filterName of filterNames) {
  watch(
    () => searchValues[filterName],
    () => {},
    { immediate: true }
  );
}

const clearAllSearchFields = () => {
  searchService.clearAllSearches();
};

defineExpose({
  clearAllSearchFields,
});
</script>

<style lang="sass">
.filters-grid
  margin-top: 10px
@import '../styles/filters'
</style>
