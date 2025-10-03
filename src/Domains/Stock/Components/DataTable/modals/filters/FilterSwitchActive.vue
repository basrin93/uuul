<template>
  <div v-if="stockStore.activeTab === 0" class="active-stock-toggle">
    <v-chip
      :variant="isActive ? 'elevated' : 'outlined'"
      :class="{ 'active-chip': isActive }"
      @click="handleToggle"
      color="primary"
    >
      <v-icon class="mr-1" size="small">mdi-filter-check</v-icon>
      Активный сток
      <v-icon v-if="isActive" class="ml-1" size="small">mdi-check-circle</v-icon>
    </v-chip>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import { SeizedPropertyStatus } from '@/Domains/StockDetails/Enums/SeizedPropertyStatus';

const stockStore = useStockStore();

const activeStockStatuses = [
  SeizedPropertyStatus.TerminatedNotSeized,
  SeizedPropertyStatus.TerminatedSeized,
  SeizedPropertyStatus.TerminatedImpossibleSeized,
  SeizedPropertyStatus.Valuated,
  SeizedPropertyStatus.PreparationForSale,
  SeizedPropertyStatus.FreeSale,
  SeizedPropertyStatus.Reserved
];

const isActive = computed(() => {
  if (!Array.isArray(stockStore.filters.status)) return false;
  
  const hasActiveStockStatuses = activeStockStatuses.every(status =>
    stockStore.filters.status.includes(status)
  );
  const hasOnlyActiveStockStatuses = stockStore.filters.status.length === activeStockStatuses.length && hasActiveStockStatuses;
  
  return hasOnlyActiveStockStatuses;
});

const handleToggle = async () => {
  const newValue = !isActive.value;
  
  try {
    // Сохраняем все текущие фильтры, чтобы не потерять "Мой сток"
    const currentFilters = structuredClone(stockStore.filters);
    
    if (newValue) {
      currentFilters.status = [...activeStockStatuses];
    } else {
      currentFilters.status = [];
    }
    
    stockStore.statusFilter = currentFilters.status;
    await stockStore.applyFilters(currentFilters);
    
  } catch (error) {
    console.error('Ошибка при переключении активного стока:', error);
  }
};
</script>

<style scoped lang="sass">
.active-stock-toggle
  padding-right: 8px

:deep(.v-chip)
  margin: 0
  border: 2px solid transparent
  
  .v-chip__content
    font-weight: 500
    font-size: 13px
  
  &.active-chip
    background-color: $alfa_primary-blue
    color: white
    border: 2px solid $alfa_primary-blue
    font-weight: 600
</style>