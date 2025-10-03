<template>
  <v-app>
    <v-container fluid class="pa-0">
      <v-sheet class="layout-wrapper" elevation="4">
        <!-- Показываем лоадер пока не инициализирован -->
        <div
          v-if="!store.isInitialized"
          class="d-flex align-center justify-center"
          style="height: 100vh"
        >
          <v-progress-circular indeterminate color="primary" size="50" />
        </div>

        <v-row v-else no-gutters>
          <!-- Панель управления -->
          <DetailsControl
            :is-collapsed="store.isSidebarCollapsed"
            :active-tab="store.activeTab"
            :tabs="tabs"
            @toggle-panel="store.toggleSidebar"
            @update:active-tab="store.setActiveTab"
          />

          <!-- Контент -->
          <v-col class="content-area">
            <v-sheet class="top-panel" elevation="1">
              <Breadcrumbs :items="store.breadcrumbItems" />
            </v-sheet>

            <v-sheet class="dynamic-content" elevation="2" :key="store.activeTab">
              <!-- вставить компоненты которые будут октрывать окна по созданию сделки и редактированию -->
              <PanelHeader :quick-info="characteristicStore.quickInfo" />
              <RealizationModal ref="realizationModalRef" />

              <v-fade-transition mode="out-in">
                <component
                  :is="store.currentComponent"
                  :key="store.activeTab"
                  @update:loading="store.setLoading"
                />
              </v-fade-transition>

              <v-overlay v-model="store.isLoading" class="align-center justify-center" persistent>
                <v-progress-circular indeterminate color="primary" />
              </v-overlay>
            </v-sheet>
          </v-col>
        </v-row>
      </v-sheet>
    </v-container>
  </v-app>
</template>

<script setup lang="ts">
import { onMounted, ref, provide } from 'vue';
import type { Tab } from '@/Domains/StockDetails/API/Main/SeizedPropertySidebarService';
import sidebarService from '@/Domains/StockDetails/API/Main/SeizedPropertySidebarService';
import DetailsControl from '@/Domains/StockDetails/Components/DetailsControls/DetailsControl.vue';
import Breadcrumbs from '@/components/ui/Breadcrumbs.vue';
import { useLayoutStore } from '@/Domains/StockDetails/Stores/stockdetails';
import PermissionsService from '@/services/Stock/api/Shared/PermissionsService';
import PanelHeader from '@/Domains/StockDetails/Components/PanelHeader.vue';
import RealizationModal from '@/Domains/StockDetails/Components/Realization/RealizationModal.vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
const characteristicStore = useCharacteristicsStore();

const store = useLayoutStore();
const tabs = ref<Tab[]>([]);

onMounted(async () => {
  try {
    if (!PermissionsService.isInitialized.value) {
      await PermissionsService.initialize();
    }

    //@ts-ignore
    tabs.value = await sidebarService.fetchSidebarTabs();

    store.initializeWithTabs(tabs.value);
  } catch (error) {
    console.error('Ошибка при загрузке табов:', error);
    store.isInitialized = true;
  }
});
</script>

<style lang="sass" scoped>
@import 'styles/stock-details'
</style>
