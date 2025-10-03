<template>
  <v-menu
    v-model="dialog"
    location="bottom end"
    :close-on-content-click="false"
    min-width="990"
    transition="scroll-y-transition"
    activator="#filters-trigger"
    @update:model-value="handleMenuOpen"
    style="z-index: 1000"
  >
    <v-card v-if="isLoading" class="pa-4">
      <v-progress-circular indeterminate />
    </v-card>

    <filter-content
      v-else
      :filters="filters"
      :active-filters-count="activeFiltersCount"
      @apply="handleApply"
      @reset="handleReset"
      @update:filter="handleFilterUpdate"
      @clear-filter="handleClearFilter"
    />
  </v-menu>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import { useVehicleFiltersStore } from '@/Domains/Stock/Stores/vehicleFiltersStore';
import { useActiveFiltersCount } from '@/Domains/Stock/Composables/filters/useActiveFiltersCount';
import { useFilters } from '@/Domains/Stock/Composables/store/useFilters';
import FilterContent from './FilterContent.vue';
import type { Filters } from '@/types/filters';

const stockStore = useStockStore();
const vehicleFiltersStore = useVehicleFiltersStore();
const { setActiveFiltersCount } = useActiveFiltersCount();

const {
  filters,
  appliedFilters,
  statusFilter,
  activeFiltersCount,
  loadFiltersFromStorage,
  saveFiltersToStorage,
  clearFiltersFromStorage,
  saveAppliedFilters,
  isFilterApplied,
  clearAppliedFilters,
} = useFilters();

const isLoading = ref<boolean>(false);
const isInitialized = ref<boolean>(false);

const dialog = ref<boolean>(false);

watch(
  () => stockStore.filterDialog,
  (newValue: boolean) => {
    dialog.value = newValue;
  }
);

watch(dialog, (newValue: boolean) => {
  if (!newValue) stockStore.filterDialog = false;
});

watch(
  activeFiltersCount,
  (newCount: number | undefined) => {
    setActiveFiltersCount(newCount || 0);
  },
  { immediate: true }
);

watch(
  statusFilter,
  newValue => {
    stockStore.statusFilter = newValue;
  },
  { immediate: true }
);

watch(
  () => stockStore.statusFilter,
  (newStatusFilter) => {
      filters.value.status = newStatusFilter;
      saveAppliedFilters();
  }
);

watch(
  () => stockStore.isMyStockOnly,
  () => {
    filters.value.responsible = stockStore.filters.responsible;
    saveAppliedFilters();
  }
);

const loadSavedFilters = async (): Promise<void> => {
  try {
    loadFiltersFromStorage(stockStore.currentStatusGroup);

    if (filters.value.vehicleType?.length) {
      await vehicleFiltersStore.handleVehicleTypeChange(filters.value.vehicleType[0]);

      if (filters.value.vehicleKind?.length) {
        await vehicleFiltersStore.handleVehicleKindChange(filters.value.vehicleKind[0]);

        if (filters.value.vehicleSubKind?.length) {
          await vehicleFiltersStore.loadBrands({
            type: filters.value.vehicleType[0],
            subtype1: filters.value.vehicleKind[0],
            subtype2: filters.value.vehicleSubKind[0],
          });
        }
      }
    }

    if (filters.value.brand?.length) {
      const brandsParams: Record<string, string> = {};

      if (filters.value.vehicleType?.length) {
        brandsParams.type = filters.value.vehicleType[0];
      }
      if (filters.value.vehicleKind?.length) {
        brandsParams.subtype1 = filters.value.vehicleKind[0];
      }
      if (filters.value.vehicleSubKind?.length) {
        brandsParams.subtype2 = filters.value.vehicleSubKind[0];
      }

      if (Object.keys(brandsParams).length > 0) {
        await vehicleFiltersStore.loadBrands(brandsParams);
      }

      await vehicleFiltersStore.loadModels(filters.value.brand[0]);

      if (filters.value.model?.length) {
        await vehicleFiltersStore.loadEquipments(filters.value.model[0]);
      }
    }
  } catch (error) {
    console.error('Ошибка при загрузке сохраненных фильтров:', error);
  }
};

const initializeBasicFilters = async (): Promise<void> => {
  if (!isInitialized.value) {
    await Promise.all([
      vehicleFiltersStore.loadStatuses(stockStore.currentStatusGroup),
      vehicleFiltersStore.loadLiquidities(),
      vehicleFiltersStore.loadVehicleTypes(),
    ]);
    isInitialized.value = true;
  }
};

const loadDependentFilters = async (): Promise<void> => {
  try {
    isLoading.value = true;
    await loadSavedFilters();
  } finally {
    isLoading.value = false;
  }
};

const handleMenuOpen = async (value: boolean): Promise<void> => {
  if (value) {
    if (!isInitialized.value) {
      await initializeBasicFilters();
    }
    await loadDependentFilters();
  }
};

const handleApply = (): void => {
  console.log('💾 Applying filters:', filters.value);

  saveFiltersToStorage(stockStore.currentStatusGroup);
  const filtersCopy = JSON.parse(JSON.stringify(filters.value));

  saveAppliedFilters();
  console.log('💾 Saved applied filters:', JSON.parse(JSON.stringify(filters.value)));

  stockStore.applyFilters(filtersCopy);
  dialog.value = false;
};

const handleReset = async (): Promise<void> => {
  clearFiltersFromStorage(stockStore.currentStatusGroup);

  clearAppliedFilters();

  await Promise.all([stockStore.resetFilters(), vehicleFiltersStore.$reset()]);

  isInitialized.value = false;
};

const handleFilterUpdate = (filterType: keyof Filters, value: any): void => {
  filters.value[filterType] = value as never;

  if (filterType === 'status') {
    stockStore.statusFilter = value;
  }

  // Проверяем только если это массив и фильтр был применен
  if (Array.isArray(value) && isFilterApplied(filterType)) {
    const appliedValue = appliedFilters.value[filterType];

    if (Array.isArray(appliedValue)) {
      // Проверяем, был ли удален элемент который был в примененных фильтрах
      const removedItems = appliedValue.filter(item => !value.includes(item));
      // Проверяем что массив стал меньше (важно!)
      const wasReduced = value.length < appliedValue.length;

      console.log('🔍 Checking removed items:', {
        filterType,
        appliedItems: [...appliedValue],
        currentItems: [...value],
        removedItems,
        wasReduced,
        shouldApply: removedItems.length > 0 && wasReduced,
      });

      // Если были удалены элементы из примененных фильтров И массив уменьшился - отправляем запрос
      if (removedItems.length > 0 && wasReduced) {
        console.log('✅ Applied filter item was removed, applying to server');
        const filtersCopy = JSON.parse(JSON.stringify(filters.value));
        stockStore.applyFilters(filtersCopy);
      }
    }
  }
};

const handleClearFilter = (filterType: keyof Filters): void => {
  if (Array.isArray(filters.value[filterType])) {
    (filters.value[filterType] as any[]) = [];
  } else {
    filters.value[filterType] = null as never;
  }

  const filtersCopy = JSON.parse(JSON.stringify(filters.value));
  stockStore.applyFilters(filtersCopy);
};

onMounted(async () => {
  loadFiltersFromStorage(stockStore.currentStatusGroup);

  if (activeFiltersCount.value && activeFiltersCount.value > 0) {
    isLoading.value = true;
    try {
      await initializeBasicFilters();
      await loadSavedFilters();
    } finally {
      isLoading.value = false;
    }
  }

  dialog.value = stockStore.filterDialog;
});

defineExpose({
  activeFiltersCount,
  handleReset,
});
</script>
