import { computed, shallowRef, onMounted, onUnmounted, shallowReactive } from 'vue';

// Кеш для классов скелетона
const SKELETON_CLASS_CACHE = new Map<string, string>();

// Предкомпилированные паттерны для классов
const CLASS_PATTERNS = [
  { pattern: /date|created|updated/, class: 'skeleton-text-medium' },
  { pattern: /price|amount|year/, class: 'skeleton-text-short' },
  { pattern: /description|comment/, class: 'skeleton-text-long' },
  { pattern: /name|title/, class: 'skeleton-text-medium' },
  { pattern: /vin|number/, class: 'skeleton-text-long' },
];

// Глобальный кеш структур для разных наборов заголовков
const STRUCTURE_CACHE = new Map<string, any>();

// Пул переиспользуемых объектов скелетонов
const SKELETON_POOL: any[] = [];
const MAX_POOL_SIZE = 50;

// WeakMap для кеширования результатов computed
const COMPUTED_CACHE = new WeakMap();

export function useProgressiveSkeleton(items, itemsPerPage, isLoading, headers = null) {
  // Используем shallowReactive для меньшей реактивности
  const state = shallowReactive({
    visibleRowsCount: 8,
    lastHeadersHash: '',
    skeletonStructure: null,
    cachedSkeletonItems: null,
    lastSkeletonCount: 0,
  });

  let resizeObserver: ResizeObserver | null = null;
  let tableContainer: HTMLElement | null = null;
  let resizeTimeout: number | null = null;
  let initTimeout: number | null = null;

  // Мемоизированная функция для создания хеша заголовков
  const getHeadersHash = (headers): string => {
    if (!headers?.value) return '';

    // Используем кеш для одинаковых массивов заголовков
    const headersArray = headers.value;
    if (COMPUTED_CACHE.has(headersArray)) {
      return COMPUTED_CACHE.get(headersArray);
    }

    const hash = headersArray
        .filter(h => h.visible && h.value)
        .map(h => h.value)
        .join('|');

    COMPUTED_CACHE.set(headersArray, hash);
    return hash;
  };

  // Оптимизированная генерация структуры скелетона
  const generateSkeletonStructure = (headersHash: string) => {
    // Проверяем глобальный кеш
    if (STRUCTURE_CACHE.has(headersHash)) {
      return STRUCTURE_CACHE.get(headersHash);
    }

    const structure = Object.create(null); // Быстрее чем {}

    // Базовые поля
    structure.uid = '';
    structure._skeleton = true;
    structure.status = { name: '' };
    structure.vin = '';
    structure.lot_number = '';
    structure.state_number = '';
    structure.leasing_contract = { leasing_contract_number: '' };

    if (!headers?.value) {
      STRUCTURE_CACHE.set(headersHash, structure);
      return structure;
    }

    // Оптимизированная обработка заголовков
    const processedFields = new Set([
      'uid',
      '_skeleton',
      'status',
      'vin',
      'lot_number',
      'state_number',
      'leasing_contract',
    ]);

    for (let i = 0, len = headers.value.length; i < len; i++) {
      const header = headers.value[i];

      if (!header.visible || !header.value || processedFields.has(header.value)) {
        continue;
      }

      const fieldPath = header.value;
      const dotIndex = fieldPath.indexOf('.');

      if (dotIndex === -1) {
        structure[fieldPath] = '';
      } else {
        // Оптимизированная обработка вложенных путей
        const parts = fieldPath.split('.');
        let current = structure;

        for (let j = 0, partsLen = parts.length - 1; j < partsLen; j++) {
          const part = parts[j];
          current[part] = current[part] || Object.create(null);
          current = current[part];
        }
        current[parts[parts.length - 1]] = '';
      }

      processedFields.add(header.value);
    }

    // Сохраняем в кеш
    STRUCTURE_CACHE.set(headersHash, structure);
    return structure;
  };

  // Функция для получения объекта из пула или создания нового
  const getSkeletonItem = (baseStructure: any, index: number) => {
    let item = SKELETON_POOL.pop();

    if (!item) {
      item = {};
    }

    // Быстрое копирование свойств
    Object.assign(item, baseStructure);
    item.uid = `skeleton-${index}`;

    return item;
  };

  // Возврат объектов в пул
  const returnToPool = (items: any[]) => {
    if (!items || SKELETON_POOL.length >= MAX_POOL_SIZE) return;

    for (
        let i = 0, len = Math.min(items.length, MAX_POOL_SIZE - SKELETON_POOL.length);
        i < len;
        i++
    ) {
      const item = items[i];
      if (item && item._skeleton) {
        // Очищаем объект для переиспользования
        for (const key in item) {
          if (key !== '_skeleton') {
            delete item[key];
          }
        }
        SKELETON_POOL.push(item);
      }
    }
  };

  // Оптимизированная генерация скелетон-элементов
  const generateSkeletonItems = (count: number) => {
    const currentHash = getHeadersHash(headers);

    // Проверяем, нужно ли обновить структуру
    if (currentHash !== state.lastHeadersHash || !state.skeletonStructure) {
      state.skeletonStructure = generateSkeletonStructure(currentHash);
      state.lastHeadersHash = currentHash;
      // Сбрасываем кеш при изменении структуры
      if (state.cachedSkeletonItems) {
        returnToPool(state.cachedSkeletonItems);
        state.cachedSkeletonItems = null;
      }
    }

    // Используем кешированные элементы если количество не изменилось
    if (state.cachedSkeletonItems && state.lastSkeletonCount === count) {
      return state.cachedSkeletonItems;
    }

    // Возвращаем старые элементы в пул
    if (state.cachedSkeletonItems) {
      returnToPool(state.cachedSkeletonItems);
    }

    const safeCount = Math.min(count, 100); // Защита от слишком больших массивов
    const items = new Array(safeCount);
    const baseStructure = state.skeletonStructure;

    for (let i = 0; i < safeCount; i++) {
      items[i] = getSkeletonItem(baseStructure, i);
    }

    state.cachedSkeletonItems = items;
    state.lastSkeletonCount = safeCount;

    return items;
  };

  // Вычисляем количество видимых строк на экране с кешированием элементов
  const calculateVisibleRows = () => {
    if (!tableContainer) {
      tableContainer = document.querySelector('.v-data-table__wrapper');
      if (!tableContainer) return 8;
    }

    // Кешируем элементы для избежания повторных запросов к DOM
    const existingRow = tableContainer.querySelector('tbody tr');
    const headerElement = tableContainer.querySelector('thead');

    const realRowHeight = existingRow?.offsetHeight || 48;
    const realHeaderHeight = headerElement?.offsetHeight || 56;

    const containerHeight = tableContainer.clientHeight;
    const availableHeight = containerHeight - realHeaderHeight;

    const exactRows = Math.floor(availableHeight / realRowHeight);
    const maxRows = itemsPerPage?.value || 25; // Безопасное получение значения

    return Math.max(6, Math.min(exactRows, maxRows));
  };

  // Элементы для отображения с мемоизацией
  const displayItems = computed(() => {
    if (!isLoading?.value) {
      // Очищаем кеш когда не загружаем
      if (state.cachedSkeletonItems) {
        returnToPool(state.cachedSkeletonItems);
        state.cachedSkeletonItems = null;
      }
      return items?.value || [];
    }

    return generateSkeletonItems(state.visibleRowsCount);
  });

  // Оптимизированное определение класса скелетона
  const getSkeletonClass = (fieldName: string): string => {
    // Проверяем кеш
    let className = SKELETON_CLASS_CACHE.get(fieldName);
    if (className) return className;

    // Находим подходящий класс
    for (let i = 0, len = CLASS_PATTERNS.length; i < len; i++) {
      if (CLASS_PATTERNS[i].pattern.test(fieldName)) {
        className = CLASS_PATTERNS[i].class;
        SKELETON_CLASS_CACHE.set(fieldName, className);
        return className;
      }
    }

    // Дефолтный класс
    className = 'skeleton-text-medium';
    SKELETON_CLASS_CACHE.set(fieldName, className);
    return className;
  };

  // Оптимизированный обработчик изменения размера
  const handleResize = () => {
    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
    }

    resizeTimeout = window.setTimeout(() => {
      const newCount = calculateVisibleRows();
      if (newCount !== state.visibleRowsCount) {
        state.visibleRowsCount = newCount;
        // Сбрасываем кеш при изменении количества строк
        if (state.cachedSkeletonItems && isLoading?.value) {
          state.cachedSkeletonItems = null;
        }
      }
      resizeTimeout = null;
    }, 100);
  };

  // Инициализация наблюдения за размером
  const initializeObserver = () => {
    tableContainer = document.querySelector('.v-data-table__wrapper');

    if (!tableContainer) {
      initTimeout = window.setTimeout(initializeObserver, 200);
      return;
    }

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(tableContainer);

    // Начальный расчет
    state.visibleRowsCount = calculateVisibleRows();
  };

  onMounted(() => {
    initTimeout = window.setTimeout(initializeObserver, 150);
  });

  onUnmounted(() => {
    // Очистка всех ресурсов
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }

    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
      resizeTimeout = null;
    }

    if (initTimeout) {
      clearTimeout(initTimeout);
      initTimeout = null;
    }

    // Возвращаем элементы в пул
    if (state.cachedSkeletonItems) {
      returnToPool(state.cachedSkeletonItems);
      state.cachedSkeletonItems = null;
    }

    tableContainer = null;
  });

  return {
    displayItems,
    getSkeletonClass,
    generateSkeletonItems,
    visibleRowsCount: computed(() => state.visibleRowsCount),
  };
}