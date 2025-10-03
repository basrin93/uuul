import { computed, ref } from 'vue';
import { Header } from '@/types';
import ColumnsService from '@/Domains/Stock/API/Columns/ColumnsService';

export function useHeaders() {
  const headers = ref<Header[]>([]);
  const isLoadingHeaders = ref(false);

  const visibleHeaders = computed(() => {
    const visible = headers.value.filter(header => header.visible);
    console.log('👁️ Видимые заголовки:', visible);
    return visible;
  });

  const loadHeadersFromBackend = async (statusGroup: string = 'Active') => {
    try {
      isLoadingHeaders.value = true;
      console.log('🔄 Загрузка колонок для группы:', statusGroup);
      const backendHeaders = await ColumnsService.fetchColumns(statusGroup as any);
      headers.value = backendHeaders;
      console.log('✅ Колонки загружены с бэкенда:', backendHeaders.length);
    } catch (error) {
      console.error('❌ Ошибка загрузки колонок:', error);
      headers.value = [];
      throw error;
    } finally {
      isLoadingHeaders.value = false;
    }
  };

  const updateHeaderVisibility = (headerValue: string, isVisible: boolean) => {
    const header = headers.value.find(h => h.value === headerValue);
    if (header) {
      header.visible = isVisible;
    }
  };

  const updateHeadersVisibility = (updatedHeaders: Header[]) => {
    updatedHeaders.forEach(updatedHeader => {
      updateHeaderVisibility(updatedHeader.value, updatedHeader.visible);
    });
  };

  const resetHeadersVisibility = () => {
    headers.value.forEach(header => {
      header.visible = true;
    });
  };

  return {
    headers,
    visibleHeaders,
    isLoadingHeaders,
    loadHeadersFromBackend,
    updateHeaderVisibility,
    updateHeadersVisibility,
    resetHeadersVisibility,
  };
}