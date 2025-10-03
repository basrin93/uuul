export const numericValidations = {
  // Базовая валидация для числовых полей
  numeric: (value: any) => {
    if (!value) return true;
    const onlyDigits = /^[0-9]+$/.test(value);
    if (!onlyDigits) return 'Допускаются только цифры';
    if (value.length > 1 && value.startsWith('0')) {
      return 'Некорректный формат данных';
    }
    return true;
  },

  // Валидация с предупреждением для пробега
  mileageWarning: (value: any) => {
    if (value && parseInt(value, 10) >= 1000000) {
      return 'Введен пробег больше 1 млн. км, проверьте значение';
    }
    return true;
  },

  // Валидация с предупреждением для наработки
  engineHoursWarning: (value: any) => {
    if (value && parseInt(value, 10) >= 100000) {
      return 'Введена наработка больше 100 тыс. м.ч., проверьте значение';
    }
    return true;
  },

  // Фильтр для ввода с клавиатуры
  filterNumericInput: (e: KeyboardEvent) => {
    const char = String.fromCharCode(e.keyCode || e.charCode);
    if (!/^[0-9]$/.test(char)) {
      e.preventDefault();
    }
  },

  // Обработчик вставки с очисткой от пробелов
  cleanNumericPaste: (text: string): string => {
    return text.replace(/\s/g, '').replace(/\D/g, '');
  },

  filterPositiveInput: (e: KeyboardEvent) => {
    const char = String.fromCharCode(e.keyCode || e.charCode);
    const currentValue = (e.target as HTMLInputElement).value;

    // Блокируем все нецифровые символы (включая минус)
    if (!/^[0-9]$/.test(char)) {
      e.preventDefault();
      return;
    }

    // Блокируем ввод "0" если поле пустое (нельзя начинать с 0)
    if (char === '0' && currentValue === '') {
      e.preventDefault();
      return;
    }

    // Блокируем ввод "0" если уже есть только один символ и это не 0
    // (разрешаем 10, 20, но блокируем 00)
    if (char === '0' && currentValue.length === 1 && currentValue === '0') {
      e.preventDefault();
      return;
    }
  },

  // Проверка на превышение порогов
  checkThresholds: {
    mileage: (value: string | number) => {
      const numValue = typeof value === 'string' ? parseInt(value, 10) : value;
      return numValue > 1000000;
    },
    engineHours: (value: string | number) => {
      const numValue = typeof value === 'string' ? parseInt(value, 10) : value;
      return numValue > 100000;
    },
  },
};

// Тексты предупреждений
export const warningMessages = {
  mileage: 'Введен пробег больше 1 млн. км, проверьте значение',
  engineHours: 'Введена наработка больше 100 тыс. м.ч., проверьте значение',
};
