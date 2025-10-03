import { computed, ComputedRef } from 'vue';

// Общий массив для подсчета активных фильтров
const ARRAY_FILTERS = [
  'status',
  'vehicleType',
  'vehicleKind',
  'vehicleSubKind',
  'brand',
  'model',
  'equipment',
  'liquidity',
  'includeTags',
  'excludeTags',
];

export function useFiltersCount(filters: any): ComputedRef<number> {
  return computed(() => {
    if (!filters?.value) return 0;

    let count = 0;

    // Считаем массивы фильтров
    count += Object.entries(filters.value)
      .filter(([key, value]) => Array.isArray(value) && ARRAY_FILTERS.includes(key))
      .reduce((sum, [_, arr]) => sum + (arr as any[]).length, 0);

    // Считаем approved_for_sale только если он не null
    if (filters.value.approved_for_sale !== null && filters.value.approved_for_sale !== undefined) {
      count += 1;
    }

    return count;
  });
}
