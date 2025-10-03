// composables/useEquipmentModal.ts
import { provide } from 'vue';
import { useEquipmentStore } from '@/Domains/StockDetails/Stores/EquipmentStore';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';

export function useEquipmentModal() {
  const equipmentStore = useEquipmentStore();
  const filterNames = ['type', 'kind', 'subKind', 'brand', 'model', 'equipment'];
  const searchService = new SelectSearchService(filterNames);

  // Предоставляем сервис поиска для дочерних компонентов
  provide('searchService', searchService);
  provide('searchValues', searchService.getSearchValues());

  // Функция для получения отфильтрованных элементов
  const getFilteredItems = (filterName: string) => {
    const itemsMap = {
      type: equipmentStore.typeItems,
      kind: equipmentStore.kindItems,
      subKind: equipmentStore.subKindItems,
      brand: equipmentStore.brandItems,
      model: equipmentStore.modelItems,
      equipment: equipmentStore.equipmentItems,
    };

    const items = itemsMap[filterName] || [];

    // Преобразуем items в формат с text для поиска
    const formattedItems = items.map(item => ({
      ...item,
      text: item.name || item.equipment_name,
    }));

    return searchService.filterItems(formattedItems, filterName);
  };

  // Определение статуса поля
  const getFieldStatus = (fieldName: string): 'active' | 'pending' | 'disabled' => {
    const statusMap = {
      kind: {
        available: equipmentStore.kindAvailable,
        loading: equipmentStore.isLoadingKinds,
        items: equipmentStore.kindItems,
      },
      subKind: {
        available: equipmentStore.subKindAvailable,
        loading: equipmentStore.isLoadingSubKinds,
        items: equipmentStore.subKindItems,
      },
      brand: {
        available: equipmentStore.brandAvailable,
        loading: equipmentStore.isLoadingBrands,
        items: equipmentStore.brandItems,
      },
      model: {
        available: equipmentStore.modelAvailable,
        loading: equipmentStore.isLoadingModels,
        items: equipmentStore.modelItems,
      },
      equipment: {
        available: equipmentStore.equipmentAvailable,
        loading: equipmentStore.isLoadingEquipments,
        items: equipmentStore.equipmentItems,
      },
    };

    const field = statusMap[fieldName];
    if (!field) return 'disabled';

    if (field.loading) return 'pending';
    if (field.available && field.items.length > 0) return 'active';
    return 'disabled';
  };

  // Определение CSS класса для селекта
  const getSelectClass = (fieldName: string): string => {
    const status = getFieldStatus(fieldName);
    return status === 'active' ? 'select-available' : 'select-disabled';
  };

  const resetAll = () => {
    equipmentStore.resetStore();
    searchService.clearAllSearches();
  };

  return {
    equipmentStore,
    searchService,
    getFilteredItems,
    getFieldStatus,
    getSelectClass,
    resetAll,
  };
}
