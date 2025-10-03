import { ref } from 'vue';

const globalActiveFiltersCount = ref<number>(0);

export function useActiveFiltersCount() {
  const setActiveFiltersCount = (count: number): void => {
    globalActiveFiltersCount.value = count;
  };

  return {
    activeFiltersCount: globalActiveFiltersCount,
    setActiveFiltersCount,
  };
}
