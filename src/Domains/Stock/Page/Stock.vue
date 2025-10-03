<template>
  <v-container fluid>
    <v-card>
      <div v-if="stockStore.tabs && stockStore.tabs.length > 0">
        <TabsComponent
            :activeTab.sync="stockStore.activeTab"
            :tabs="stockStore.tabs"
            :count="stockStore.count"
            @tab-changed="stockStore.handleTabChange"
        />
      </div>

      <div v-else-if="stockStore.isInitialized" class="no-tabs-message">
        <v-progress-circular indeterminate></v-progress-circular>
        <span class="ml-2">Загрузка вкладок...</span>
      </div>

      <!-- Показываем баннер если нет доступа к текущей вкладке или вообще к вкладкам -->
      <AccessRestricted v-if="showAccessDenied" :message="accessDeniedMessage" />

      <!-- Основной контент отображаем только если есть доступ -->
      <template v-else>
        <v-card-title class="card-title">
          <SearchBar
              :value="stockStore.search"
              :loading="stockStore.isSearchLoading"
              @input="stockStore.onSearchInput"
              label="Поиск (ДЛ, VIN, Гос.номер, № Лота)"
              @resetSearch="stockStore.resetSearch"
          />
          <div class="toolbar-container">
            <ToolbarButtons
                :active-filters-count="filterDialogRef?.activeFiltersCount"
                :is-archive-tab="stockStore.currentStatusGroup === 'Archive'"
                :is-edit-mode="isEditMode"
                :is-resetting-filters="isResettingFilters"
                :current-tab="getTabForPermissions(stockStore.currentStatusGroup)"
                @downloadExcel="stockStore.handleExcelDownload"
                @openSettings="stockStore.openSettings"
                @openFilters="stockStore.openFilters"
                @uploadPrices="stockStore.handlePriceImport"
                @toggleEditMode="toggleEditMode"
                @resetFilters="handleResetFilters"
            />
            <FilterDialog
                ref="filterDialogRef"
                :key="`filter-dialog-${stockStore.currentStatusGroup}-${filterDialogKey}`"
                :group="stockStore.currentStatusGroup"
                :value="stockStore.filterDialog"
                @input="stockStore.filterDialog = $event"
            />
          </div>
        </v-card-title>
        <DataTable
            :key="tableKey"
            :headers="stockStore.visibleHeaders"
            :items="stockStore.formattedItems"
            :total-count="stockStore.count"
            :loading="stockStore.isLoading"
            :search-loading="stockStore.isSearchLoading"
            :sort-by="stockStore.sortBy"
            :sort-desc="stockStore.sortDesc"
            :search="stockStore.search"
            :footer-props="stockStore.footerProps"
            :is-edit-mode="isEditMode"
            :active-filters-count="stockStore.activeFiltersCount"
            @update:page="stockStore.handlePageChange"
            @update:items-per-page="stockStore.handleItemsPerPageChange"
            @update:sort="stockStore.handleSortChange"
            @save="handleSaveChanges"
            @cancel="cancelEditMode"
            @reset-search="stockStore.resetSearch"
            @reset-filters="handleResetFilters"
        />
      </template>

      <SettingsModal
          :headers="stockStore.headers"
          :isDialogOpen.sync="stockStore.settingsDialog"
          @applySettings="stockStore.applySettings"
          @settingsApplied="handleSettingsApplied"
      />
      <ImportResultDialog
          :model-value="stockStore.showImportDialog"
          @update:model-value="stockStore.showImportDialog = $event"
          :is-loading="stockStore.isImportLoading"
          :result="stockStore.importResult"
          @close="stockStore.handleImportDialogClose"
      />
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, defineAsyncComponent, provide, computed, nextTick } from 'vue';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import { useVehicleFiltersStore } from '@/Domains/Stock/Stores/vehicleFiltersStore';
import { useFilters } from '@/Domains/Stock/Composables/store/useFilters';
import { usePermissions } from '@/composables/Permissions/usePermissions';

import TabsComponent from '@/components/ui/tabs/TabsComponent.vue';
import SearchBar from '@/components/ui/inputs/SearchBar.vue';
import ToolbarButtons from '@/Domains/Stock/Components/ToolbarButtons.vue';
import DataTable from '@/Domains/Stock/Components/DataTable/DataTable.vue';
import AccessRestricted from '@/components/ui/banners/AccessRestricted.vue';

const SettingsModal = defineAsyncComponent(
    () => import('@/Domains/Stock/Components/DataTable/modals/SettingsModal.vue')
);
const FilterDialog = defineAsyncComponent(
    () => import('@/Domains/Stock/Components/DataTable/modals/filters/FilterDialog.vue')
);
const ImportResultDialog = defineAsyncComponent(
    () => import('@/Domains/Stock/Components/DataTable/modals/ImportResultDialog.vue')
);

const stockStore = useStockStore();
const vehicleFiltersStore = useVehicleFiltersStore();
const { clearFiltersFromStorage } = useFilters();
const { can } = usePermissions();

const filterDialogRef = ref(null);
const isEditMode = ref(false);
const filterDialogKey = ref(0);
const isResettingFilters = ref(false);
const tableKey = ref(0);

function getTabForPermissions(statusGroup: string): string {
  const mapping = {
    'Active': 'all_stock',
    'Approved_for_sale': 'approved_for_sale',
    'On_sale': 'on_sale',
    'Sold': 'realized',
    'Archive': 'archive'
  };

  const result = mapping[statusGroup];

  if (!result) {
    console.error(`⚠️ Неизвестная статус группа: ${statusGroup}. Доступные: ${Object.keys(mapping).join(', ')}`);
    throw new Error(`Неподдерживаемая статус группа: ${statusGroup}`);
  }

  return result;
}

const currentTab = computed(() => getTabForPermissions(stockStore.currentStatusGroup));

const showAccessDenied = computed(() => {
  if (!stockStore.tabs || stockStore.tabs.length === 0) {
    return false;
  }

  const hasAnyTabAccess = stockStore.tabs.some(tab => {
    const tabKey = getTabForPermissions(tab.name);
    return can(`stock:${tabKey}:view`);
  });

  if (!hasAnyTabAccess) {
    return true;
  }

  const currentTabKey = getTabForPermissions(stockStore.currentStatusGroup);
  return !can(`stock:${currentTabKey}:view`);
});

const accessDeniedMessage = computed(() => {
  if (!stockStore.tabs || stockStore.tabs.length === 0) {
    return '';
  }

  const hasAnyTabAccess = stockStore.tabs.some(tab => {
    const tabKey = getTabForPermissions(tab.name);
    return can(`stock:${tabKey}:view`);
  });

  if (!hasAnyTabAccess) {
    return 'У вас нет доступа ни к одной из вкладок данного раздела. Для получения доступа обратитесь к вашему руководителю.';
  }

  const currentTabKey = getTabForPermissions(stockStore.currentStatusGroup);
  if (!can(`stock:${currentTabKey}:view`)) {
    return 'У вас нет доступа к данной вкладке. Для получения доступа обратитесь к вашему руководителю.';
  }

  return '';
});

provide('currentTab', currentTab);
provide('getTabForPermissions', getTabForPermissions);

async function toggleEditMode() {
  if (isEditMode.value) {
    cancelEditMode();
    return;
  }
  stockStore.filterDialog = false;
  isEditMode.value = true;
}

function cancelEditMode() {
  isEditMode.value = false;
}

async function handleSaveChanges() {
  try {
    stockStore.isLoading = true;
    await stockStore.refreshWithCurrentState();

    isEditMode.value = false;
  } catch (error) {
    console.error('Ошибка при сохранении массовых изменений:', error);
  } finally {
    stockStore.isLoading = false;
  }
}

async function handleResetFilters() {
  if (isResettingFilters.value) return;

  isResettingFilters.value = true;

  try {
    stockStore.filterDialog = false;
    clearFiltersFromStorage(stockStore.currentStatusGroup);

    await Promise.all([stockStore.resetFilters(), vehicleFiltersStore.$reset()]);

    filterDialogKey.value++;
  } catch (error) {
    console.error('Ошибка при сбросе фильтров:', error);
  } finally {
    isResettingFilters.value = false;
  }
}

async function handleSettingsApplied() {
  await nextTick();
  tableKey.value++;

  await nextTick();
}

onMounted(() => {
  if (stockStore.isInitialized) {
    stockStore.refreshWithCurrentState().catch(error => {
      console.error('📄 TableView - ошибка обновления:', error);
    });
  } else {
    stockStore.initialize().catch(error => {
      console.error('📄 TableView - ошибка инициализации:', error);
    });
  }
});

onUnmounted(() => {
  stockStore.resetSearch();
});
</script>

<style lang="sass" scoped>
@import 'styles/stock.sass'

.no-tabs-message
  display: flex
  align-items: center
  justify-content: center
  padding: 20px
  color: #757575
</style>