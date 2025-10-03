import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { ref } from 'vue';
import { usePagination } from '@/Domains/Stock/Composables/table/usePagination';

// Мокаем стор
const mockStockStore = {
  page: 1,
  itemsPerPage: 10,
  isInitialized: true,
};

jest.mock('@/Domains/Stock/Stores/stockStore', () => ({
  useStockStore: () => mockStockStore,
}));

describe('usePagination', () => {
  let totalCount: any;
  let onPageChange: any;
  let onItemsPerPageChange: any;

  beforeEach(() => {
    totalCount = ref(100);
    onPageChange = jest.fn();
    onItemsPerPageChange = jest.fn();

    // Сбрасываем мок стора
    mockStockStore.page = 1;
    mockStockStore.itemsPerPage = 10;
    mockStockStore.isInitialized = true;
  });

  it('правильно вычисляет количество страниц', () => {
    const { pageCount } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    expect(pageCount.value).toBe(10); // 100 / 10 = 10

    totalCount.value = 95;
    expect(pageCount.value).toBe(10); // Math.ceil(95/10) = 10

    totalCount.value = 101;
    expect(pageCount.value).toBe(11); // Math.ceil(101/10) = 11
  });

  it('правильно вычисляет индекс элемента', () => {
    const { calculateItemIndex } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    // Страница 1, элемент 0 = индекс 1
    expect(calculateItemIndex(0)).toBe(1);
    expect(calculateItemIndex(9)).toBe(10);

    // Страница 2
    mockStockStore.page = 2;
    expect(calculateItemIndex(0)).toBe(11);
    expect(calculateItemIndex(9)).toBe(20);
  });

  it('вызывает onPageChange при изменении страницы', async () => {
    const { handlePageChange } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    await handlePageChange(5);

    expect(onPageChange).toHaveBeenCalledWith(5);
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it('вызывает onItemsPerPageChange при изменении количества элементов', async () => {
    const { handleItemsPerPageChange } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    await handleItemsPerPageChange(25);

    expect(onItemsPerPageChange).toHaveBeenCalledWith(25);
    expect(onItemsPerPageChange).toHaveBeenCalledTimes(1);
  });

  it('блокирует повторные вызовы во время обработки', async () => {
    const { handlePageChange, isRecalculating } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    // Делаем callback медленным
    onPageChange.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    const promise1 = handlePageChange(2);
    const promise2 = handlePageChange(3);

    expect(isRecalculating.value).toBe(true);

    await Promise.all([promise1, promise2]);

    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(isRecalculating.value).toBe(false);
  });

  it('не вызывает коллбеки если стор не инициализирован', async () => {
    mockStockStore.isInitialized = false;

    const { page, itemsPerPage } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    page.value = 5;
    itemsPerPage.value = 25;

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(onPageChange).not.toHaveBeenCalled();
    expect(onItemsPerPageChange).not.toHaveBeenCalled();
  });

  it('возвращает минимум 1 страницу при нулевом количестве', () => {
    totalCount.value = 0;

    const { pageCount } = usePagination({
      totalCount,
      onPageChange,
      onItemsPerPageChange,
    });

    expect(pageCount.value).toBe(1);
  });
});
