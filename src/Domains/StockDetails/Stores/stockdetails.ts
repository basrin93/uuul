import { defineStore } from 'pinia';
import { tabs } from '@/constants/tabs';
import InProgress from '@/components/ui/banners/InProgress.vue';
import RealizationV2 from '@/Domains/StockDetails/Components/Realization/RealizationV2.vue';
import { useFeatures } from '@/composables/useFeatures';

const { isEnabled } = useFeatures();
interface PropertyState {
  state: string;
  stateCode: number;
  message: string | null;
}

export const useLayoutStore = defineStore('layout', {
  state: () => ({
    activeTab: 0,
    isLoading: false,
    isSidebarCollapsed: false,
    propertyState: null as PropertyState | null,
    isInitialized: false,
  }),

  getters: {
    currentComponent: state => {
      const tab = tabs.find(tab => tab.id === state.activeTab);
      if (!tab) {
        return InProgress;
      }
      if (tab.id === 5 && isEnabled('REALIZATION_V2').value) {
        return RealizationV2;
      }
      return tab.component;
    },

    breadcrumbItems: state => [
      {
        title: 'Назад',
        path: '/stock',
      },
      {
        title: tabs.find(tab => tab.id === state.activeTab)?.name || '',
        path: '',
      },
    ],
  },

  actions: {
    toggleSidebar() {
      this.isSidebarCollapsed = !this.isSidebarCollapsed;
    },

    setLoading(value: boolean) {
      this.isLoading = value;
    },

    setActiveTab(tabId: number) {
      this.activeTab = tabId;
      try {
        sessionStorage.setItem('stockDetails_activeTab', tabId.toString());
      } catch (error) {
        console.warn('Ошибка сохранения в sessionStorage:', error);
      }
    },

    initializeWithTabs(loadedTabs: any[]) {
      try {
        const savedTab = sessionStorage.getItem('stockDetails_activeTab');
        if (savedTab) {
          const tabId = parseInt(savedTab, 10);
          if (!isNaN(tabId) && loadedTabs.some(tab => tab.id === tabId)) {
            this.activeTab = tabId;
          }
        }
      } catch (error) {
        console.warn('Ошибка загрузки из sessionStorage:', error);
      }

      this.isInitialized = true;
    },
  },
});
