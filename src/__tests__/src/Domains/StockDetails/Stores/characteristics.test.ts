import { setActivePinia, createPinia } from 'pinia';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';

// Мокаем ВСЕ внешние зависимости для изоляции unit-теста
jest.mock('@/Domains/StockDetails/Stores/options', () => ({
  useOptionsStore: jest.fn().mockReturnValue({
    // Возвращаем минимально необходимые данные
    // если options store что-то возвращает
  }),
}));

jest.mock('@/Domains/StockDetails/API/Status/SeizedPropertyStatusService', () => ({
  default: {
    getAvailableStatuses: jest.fn(),
    updateStatus: jest.fn(),
  },
}));

jest.mock('@/services/Stock/api/Shared/UsersService', () => ({
  default: {
    fetchUsers: jest.fn(),
    updateResponsible: jest.fn(),
  },
}));

jest.mock('@/Domains/StockDetails/API/Main/SeizedPropertyShortState', () => ({
  default: {
    fetchPropertyState: jest.fn(),
  },
}));

// Мокаем утилиты тоже для полной изоляции
jest.mock('@/Domains/StockDetails/API/Utils/CommonUtils', () => ({
  default: {
    getStatusCode: jest.fn(),
    getPropertyUid: jest.fn(),
  },
}));

jest.mock('@/Domains/StockDetails/Enums/SeizedPropertyStatus', () => ({
  statusNameToCode: {
    'Тестовый статус': 'TEST_STATUS',
  },
}));

describe('characteristics Store', () => {
  beforeEach(() => {
    // Создаем и устанавливаем новый экземпляр pinia перед каждым тестом
    setActivePinia(createPinia());

    // Очищаем моки
    jest.clearAllMocks();
  });

  test('создается с правильными начальными значениями', () => {
    const store = useCharacteristicsStore();

    // Проверяем только публичное API состояние
    expect(store.quickInfo).toHaveLength(7);
    expect(store.quickInfo[0].label).toBe('Допуск к реализации');
    expect(store.quickInfo[1].label).toBe('Статус');

    // Проверяем что начальные данные пусты (готовы к загрузке)
    expect(store.profileInfo.title).toBe('');
    expect(store.profileInfo.vin).toBe('');
    expect(store.characteristics).toEqual([]);
    expect(store.availableStatuses).toEqual([]);
  });

  test('правильно сбрасывает состояние через resetState', () => {
    const store = useCharacteristicsStore();

    // ВХОД: устанавливаем тестовые данные
    store.profileInfo.title = 'Тестовый заголовок';
    store.availableStatuses = ['Статус 1', 'Статус 2'];

    // ВХОД: вызываем сброс
    store.resetState();

    // ВЫХОД: проверяем что публичные данные сброшены
    expect(store.profileInfo.title).toBe('');
    expect(store.availableStatuses).toEqual([]);
    expect(store.characteristics).toEqual([]);
  });

  test('обновляет информацию профиля через updateProfileInfo', () => {
    const store = useCharacteristicsStore();

    // Проверяем начальное состояние профиля
    expect(store.profileInfo.title).toBe('');
    expect(store.profileInfo.vin).toBe('');
    expect(store.profileInfo.location).toBe('');

    // Обновляем часть данных профиля
    const updateData = {
      title: 'Toyota Camry',
      vin: '1234567890',
      location: 'Москва, Склад №1',
    };

    store.updateProfileInfo(updateData);

    // Проверяем, что данные обновились
    expect(store.profileInfo.title).toBe('Toyota Camry');
    expect(store.profileInfo.vin).toBe('1234567890');
    expect(store.profileInfo.location).toBe('Москва, Склад №1');

    // Проверяем, что остальные поля остались нетронутыми
    expect(store.profileInfo.lot).toBe('');
    expect(store.profileInfo.gos_number).toBe('');
    expect(store.profileInfo.stateCode).toBe(0);

    // Обновляем еще одно поле
    store.updateProfileInfo({ gos_number: 'А123БВ777' });
    expect(store.profileInfo.gos_number).toBe('А123БВ777');
    expect(store.profileInfo.title).toBe('Toyota Camry'); // предыдущие данные сохранились
  });

  test('управляет режимом редактирования startEditing и cancelEditing', () => {
    const store = useCharacteristicsStore();

    // Устанавливаем тестовые характеристики
    const testCharacteristics = [
      {
        title: 'Основные характеристики',
        items: [
          {
            title: 'Общие',
            items: [
              { title: 'Марка', value: 'Toyota' },
              { title: 'Модель', value: 'Camry' },
            ],
          },
        ],
      },
    ];

    store.characteristics = testCharacteristics;

    // ВХОД: вызываем startEditing()
    store.startEditing();

    // Изменяем данные (имитируем пользовательское редактирование)
    store.characteristics[0].items[0].items[0].value = 'Honda';

    // ВХОД: вызываем cancelEditing()
    store.cancelEditing();

    // ВЫХОД: проверяем что данные восстановились (поведение системы)
    expect(store.characteristics[0].items[0].items[0].value).toBe('Toyota');
  });
});
