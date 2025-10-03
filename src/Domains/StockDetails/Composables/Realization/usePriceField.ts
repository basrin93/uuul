import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { validate } from 'vee-validate';
import IMask from 'imask';

interface PriceFieldOptions {
  name: string;
  initialValue?: string | number | null;
  required?: boolean;
  min?: number;
  max?: number;
}

export function usePriceField(options: PriceFieldOptions) {
  const {
    name,
    initialValue = null,
    required = true,
    min = 100000, // минимум 100 000 рублей
    max = 999999999, // максимум 999 999 999 рублей
  } = options;

  // Реф на DOM элемент input
  const inputRef = ref<HTMLInputElement | null>(null);
  
  // Экземпляр IMask
  let maskInstance: IMask.InputMask<IMask.AnyMaskedOptions> | null = null;

  // Реактивные значения для поля
  const fieldValue = ref(formatInitialValue(initialValue));
  const errorMessage = ref('');
  const isDirty = ref(false);

  // Форматирование начального значения
  function formatInitialValue(value: string | number | null): string {
    if (!value && value !== 0) return '';
    
    const numericValue = typeof value === 'number' 
      ? value.toString() 
      : value.toString().replace(/[^\d]/g, '');
    
    if (!numericValue) return '';
    
    return formatPrice(parseInt(numericValue, 10));
  }

  // Форматирование цены с неразрывными пробелами
  function formatPrice(value: number): string {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  // Получение чистого числового значения
  function getRawValue(): number | null {
    if (!fieldValue.value) return null;
    
    const cleanValue = fieldValue.value.replace(/[^\d]/g, '');
    if (!cleanValue) return null;
    
    return parseInt(cleanValue, 10);
  }

  // Создание правил валидации для VeeValidate 3
  const validationRules = computed(() => {
    const rules: any = {};
    
    if (required) {
      rules.required = true;
    }
    
    return rules;
  });

  // Валидация поля с VeeValidate 3
  async function validateField(): Promise<boolean> {
    try {
      const value = fieldValue.value || '';
      
      // Основные правила VeeValidate
      const result = await validate(value, validationRules.value, { name });
      
      if (!result.valid) {
        errorMessage.value = result.errors[0] || 'Цена реализации обязательна для заполнения';
        return false;
      }

      // Дополнительная валидация цены
      if (fieldValue.value) {
        const numericValue = getRawValue();
        
        if (numericValue === null) {
          errorMessage.value = 'Введите корректное число';
          return false;
        }

        if (numericValue < min) {
          errorMessage.value = `Минимальная цена: ${formatPrice(min)} рублей`;
          return false;
        }

        if (numericValue > max) {
          errorMessage.value = `Максимальная цена: ${formatPrice(max)} рублей`;
          return false;
        }
      }

      errorMessage.value = '';
      return true;
      
    } catch (error) {
      console.error('Ошибка валидации цены:', error);
      errorMessage.value = 'Ошибка валидации цены';
      return false;
    }
  }

  // Настройка IMask
  function setupIMask() {
    if (!inputRef.value) return;

    // Получаем реальный input элемент из Vuetify v-text-field
    const inputElement = inputRef.value.$el?.querySelector('input') || inputRef.value;
    
    if (!inputElement || typeof inputElement.addEventListener !== 'function') {
      console.warn('Cannot find input element for IMask');
      return;
    }

    maskInstance = IMask(inputElement, {
      mask: Number,
      scale: 0, // без десятичных знаков
      thousandsSeparator: '\u00A0', // неразрывный пробел
      padFractionalZeros: false,
      normalizeZeros: true,
      radix: ',', // разделитель десятичной части (хотя мы его не используем)
      mapToRadix: ['.'], // преобразовать . в ,
      // Убираем min и max из IMask - оставляем только валидацию
      
      // Обработка событий IMask
      prepare: (value: string) => {
        // Очищаем входящее значение от всех нецифровых символов
        return value.replace(/[^\d]/g, '');
      },

      commit: (value: string, masked: any) => {
        // Обновляем реактивное значение
        fieldValue.value = masked.value;
        isDirty.value = true;
        
        // Валидируем после изменения
        setTimeout(() => {
          validateField();
        }, 0);
      },
    });

    // Синхронизируем начальное значение
    if (fieldValue.value) {
      maskInstance.value = fieldValue.value;
    }
  }

  // Обработка специальной вставки с очисткой
  function handlePaste(event: ClipboardEvent) {
    event.preventDefault();
    
    const pastedText = event.clipboardData?.getData('text') || '';
    console.log('Вставленный текст:', pastedText);
    
    // Очищаем вставленный текст от всех нецифровых символов
    let cleanedValue = pastedText
      .replace(/[\r\n\t]/g, '') // удаляем переносы строк и табы
      .replace(/[^\d,\.]/g, '') // оставляем только цифры и разделители
      .replace(/\s+/g, ''); // удаляем все пробелы
    
    // Обрабатываем дробную часть и округляем
    if (cleanedValue.includes(',') || cleanedValue.includes('.')) {
      cleanedValue = cleanedValue.replace(',', '.');
      const floatValue = parseFloat(cleanedValue);
      
      if (!isNaN(floatValue)) {
        cleanedValue = Math.round(floatValue).toString();
      } else {
        cleanedValue = cleanedValue.replace(/[^\d]/g, '');
      }
    }

    console.log('Очищенное значение:', cleanedValue);
    
    // Устанавливаем очищенное значение через IMask
    if (maskInstance && cleanedValue) {
      maskInstance.value = cleanedValue;
    }
  }

  // Обработчик blur
  function handleBlur() {
    validateField();
  }

  // Инициализация при монтировании
  onMounted(async () => {
    await nextTick();
    setupIMask();
    
    // Получаем реальный input элемент для добавления обработчика вставки
    if (inputRef.value) {
      const inputElement = inputRef.value.$el?.querySelector('input') || inputRef.value;
      if (inputElement && typeof inputElement.addEventListener === 'function') {
        inputElement.addEventListener('paste', handlePaste);
      }
    }
  });

  // Очистка при размонтировании
  onUnmounted(() => {
    if (maskInstance) {
      maskInstance.destroy();
    }
    
    // Удаляем обработчик вставки
    if (inputRef.value) {
      const inputElement = inputRef.value.$el?.querySelector('input') || inputRef.value;
      if (inputElement && typeof inputElement.removeEventListener === 'function') {
        inputElement.removeEventListener('paste', handlePaste);
      }
    }
  });

  // Отслеживание изменений fieldValue для синхронизации с IMask
  watch(fieldValue, (newValue) => {
    if (maskInstance && maskInstance.value !== newValue) {
      maskInstance.value = newValue;
    }
  });

  // Вычисляемые свойства для удобства
  const hasError = computed(() => !!errorMessage.value);
  const isValid = computed(() => !errorMessage.value && (fieldValue.value !== '' || !required));

  // Форматированное отображаемое значение
  const displayValue = computed(() => fieldValue.value || '');

  // Числовое значение для API
  const numericValue = computed(() => getRawValue());

  // Подсказка с форматом
  const hint = computed(() => {
    return ''; // Убираем подсказку с диапазоном
  });

  return {
    // Реф на input элемент
    inputRef,
    
    // Значения
    value: fieldValue,
    displayValue,
    numericValue,
    
    // Состояние валидации
    errorMessage,
    hasError,
    isValid,
    isDirty,
    
    // Обработчики событий
    handleBlur,
    
    // Утилиты
    hint,
    getRawValue,
    validateField,
    
    // Для отладки
    formatPrice,
  };
}