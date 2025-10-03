import type { Ref } from 'vue';
import { computed, ref } from 'vue';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';

interface UsePaginationOptions {
  totalCount: Ref<number>;
  onPageChange?: (page: number) => Promise<void>;
  onItemsPerPageChange?: (itemsPerPage: number) => Promise<void>;
}

export function usePagination({
  totalCount,
  onPageChange,
  onItemsPerPageChange,
}: UsePaginationOptions) {
  const stockStore = useStockStore();
  const isRecalculating = ref(false);

  const page = computed({
    get: () => stockStore.page,
    set: async newPage => {
      if (!stockStore.isInitialized || isRecalculating.value) return;
      await handlePageChange(newPage);
    },
  });

  const pageCount = computed(() => Math.ceil(totalCount.value / stockStore.itemsPerPage) || 1);

  const itemsPerPage = computed({
    get: () => stockStore.itemsPerPage,
    set: async newItemsPerPage => {
      if (!stockStore.isInitialized || isRecalculating.value) return;
      await handleItemsPerPageChange(newItemsPerPage);
    },
  });

  async function handlePageChange(newPage: number) {
    if (isRecalculating.value) return;

    isRecalculating.value = true;
    try {
      await onPageChange?.(newPage);
    } finally {
      isRecalculating.value = false;
    }
  }

  async function handleItemsPerPageChange(newItemsPerPage: number) {
    if (isRecalculating.value) return;

    isRecalculating.value = true;
    try {
      await onItemsPerPageChange?.(newItemsPerPage);
    } finally {
      isRecalculating.value = false;
    }
  }

  function calculateItemIndex(index: number): number {
    return (stockStore.page - 1) * stockStore.itemsPerPage + index + 1;
  }

  return {
    page,
    pageCount,
    itemsPerPage,
    isRecalculating,
    calculateItemIndex,
    handlePageChange,
    handleItemsPerPageChange,
  };
}
