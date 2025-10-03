// vehicleFiltersStore.spec.ts (исправленная версия)
import { setActivePinia, createPinia } from 'pinia';
import { useVehicleFiltersStore } from '@/Domains/Stock/Stores/vehicleFiltersStore';
import SeizedPropertyFiltersService from '@/Domains/Stock/API/Filters/SeizedPropertyFiltersService';

// Мокаем сервис API правильно
jest.mock('@/Domains/Stock/API/Filters/SeizedPropertyFiltersService', () => ({
  fetchStatuses: jest.fn(),
  fetchLiquidities: jest.fn(),
  fetchPropertyTypes: jest.fn(),
  fetchBrands: jest.fn(),
  fetchModels: jest.fn(),
  fetchEquipments: jest.fn(),
}));

describe('useVehicleFiltersStore', () => {
  beforeEach(() => {
    // Создаем и устанавливаем новый экземпляр pinia перед каждым тестом
    setActivePinia(createPinia());

    // Очищаем моки
    jest.clearAllMocks();

    // Настраиваем моки для возврата тестовых данных
    SeizedPropertyFiltersService.fetchStatuses.mockResolvedValue([
      { name: 'Активный', code: 'active' },
      { name: 'Архивный', code: 'archive' },
    ]);

    SeizedPropertyFiltersService.fetchLiquidities.mockResolvedValue([
      { name: 'Высокая', uid: 'high' },
      { name: 'Низкая', uid: 'low' },
    ]);

    SeizedPropertyFiltersService.fetchPropertyTypes.mockResolvedValue([
      { name: 'Легковой', uid: 'passenger_car', has_children: 'true' },
      { name: 'Грузовой', uid: 'truck', has_children: 'true' },
    ]);
  });

  test('должен быть создан с начальными значениями', () => {
    const store = useVehicleFiltersStore();

    expect(store.isInitialized).toBe(false);
    expect(store.statusItems).toEqual([]);
    expect(store.liquidityItems).toEqual([]);
    expect(store.vehicleTypeItems).toEqual([]);
  });

  test('должен успешно инициализировать данные', async () => {
    const store = useVehicleFiltersStore();

    await store.initializeData();

    // Проверяем, что API вызваны
    expect(SeizedPropertyFiltersService.fetchStatuses).toHaveBeenCalledTimes(1);
    expect(SeizedPropertyFiltersService.fetchLiquidities).toHaveBeenCalledTimes(1);
    expect(SeizedPropertyFiltersService.fetchPropertyTypes).toHaveBeenCalledTimes(1);

    // Проверяем, что данные загружены
    expect(store.isInitialized).toBe(true);
    expect(store.statusItems).toHaveLength(2);
    expect(store.liquidityItems).toHaveLength(2);
    expect(store.vehicleTypeItems).toHaveLength(2);
  });

  test('не должен вызывать API повторно при инициализации, если данные уже загружены', async () => {
    const store = useVehicleFiltersStore();

    // Первая инициализация
    await store.initializeData();

    // Сбрасываем счетчики вызовов
    jest.clearAllMocks();

    // Повторная инициализация
    await store.initializeData();

    // Проверяем, что API не вызваны повторно
    expect(SeizedPropertyFiltersService.fetchStatuses).not.toHaveBeenCalled();
    expect(SeizedPropertyFiltersService.fetchLiquidities).not.toHaveBeenCalled();
    expect(SeizedPropertyFiltersService.fetchPropertyTypes).not.toHaveBeenCalled();
  });

  test('должен загружать бренды при изменении типа ТС', async () => {
    const store = useVehicleFiltersStore();

    SeizedPropertyFiltersService.fetchBrands.mockResolvedValue([
      { name: 'Toyota', uid: 'toyota' },
      { name: 'Honda', uid: 'honda' },
    ]);

    // Имитируем выбор типа ТС
    await store.handleVehicleTypeChange(['passenger_car']);

    expect(SeizedPropertyFiltersService.fetchPropertyTypes).toHaveBeenCalledWith(['passenger_car']);
    expect(SeizedPropertyFiltersService.fetchBrands).toHaveBeenCalledWith(['passenger_car']);
    expect(store.vehicleKindItems).toHaveLength(2);
    expect(store.brandItems).toHaveLength(2);
  });

  test('должен очищать зависимые поля при смене типа ТС', async () => {
    const store = useVehicleFiltersStore();

    // Устанавливаем некоторые начальные данные
    store.vehicleKindItems = [{ text: 'Тест', value: 'test' }];
    store.vehicleSubKindItems = [{ text: 'Тест', value: 'test' }];
    store.brandItems = [{ text: 'Тест', value: 'test' }];
    store.modelItems = [{ text: 'Тест', value: 'test' }];
    store.equipmentItems = [{ text: 'Тест', value: 'test' }];

    // Имитируем выбор типа ТС с пустым массивом
    await store.handleVehicleTypeChange([]);

    // Проверяем, что зависимые поля очищены
    expect(store.vehicleKindItems).toEqual([]);
    expect(store.vehicleSubKindItems).toEqual([]);
    expect(store.brandItems).toEqual([]);
    expect(store.modelItems).toEqual([]);
    expect(store.equipmentItems).toEqual([]);
  });

  test('должен корректно сбрасывать состояние и перезагружать данные', async () => {
    const store = useVehicleFiltersStore();

    // Сначала инициализируем данные
    await store.initializeData();

    // Сбрасываем моки, чтобы проверить новые вызовы
    jest.clearAllMocks();

    // Вызываем метод сброса
    await store.$reset();

    // Проверяем, что isInitialized и данные типов сброшены
    expect(store.isInitialized).toBe(true); // После $reset и инициализации
    expect(store.liquidityItems).toHaveLength(2); // Перезагружены
    expect(store.vehicleTypeItems).toHaveLength(2); // Перезагружены

    // Проверяем, что API вызваны заново
    expect(SeizedPropertyFiltersService.fetchStatuses).toHaveBeenCalledTimes(1);
    expect(SeizedPropertyFiltersService.fetchLiquidities).toHaveBeenCalledTimes(1);
    expect(SeizedPropertyFiltersService.fetchPropertyTypes).toHaveBeenCalledTimes(1);
  });

  test('должен обрабатывать ошибки API при загрузке статусов', async () => {
    const store = useVehicleFiltersStore();

    // Имитируем ошибку API
    SeizedPropertyFiltersService.fetchStatuses.mockRejectedValue(new Error('API Error'));

    // Пытаемся загрузить статусы
    await store.loadStatuses();

    // Проверяем, что статусы пусты и ошибка обработана
    expect(store.statusItems).toEqual([]);
    expect(store.isLoading.statuses).toBe(false);
  });
});
