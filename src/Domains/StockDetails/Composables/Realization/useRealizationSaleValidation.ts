import { computed } from 'vue';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import { useFormValidation } from '@/composables/Main/useFormValidation';

export function useSaleValidation() {
  const salesStore = useSalesStore();
  const { createTextValidationRules } = useFormValidation();

  // Базовые правила валидации
  const requiredRules = [(v: any) => !!(v && v.toString().trim()) || 'Обязательное поле'];

  const priceRules = [
    (v: any) => {
      if (!v && v !== 0) return 'Цена реализации обязательна для заполнения';
      return true;
    },

    // Диапазон и формат
    (v: any) => {
      if (!v) return true;

      const numValue = parseInt(String(v).replace(/\D/g, ''), 10);

      if (isNaN(numValue)) return 'Введите корректное число';
      if (numValue < 100000) return 'Минимальная цена: 100 000 рублей';
      if (numValue > 999999999) return 'Максимальная цена: 999 999 999 рублей';

      return true;
    },
  ];

  // Правила валидации ИНН (пока пустые)
  const innValidationRules: Array<(value: any) => boolean | string> = [];

  // Правила валидации покупателя
  const buyerValidationRules = [
    (v: any) => !!(v && v.toString().trim()) || 'Выберите покупателя из списка поиска',
  ];

  // Динамические правила валидации комментария к источнику
  const sourceCommentValidationRules = computed<Array<(value: any) => boolean | string>>(() => {
    const isRequired = salesStore.generalForm.source === 'other';

    return createTextValidationRules(500, isRequired);

  });

  const contractValidationRules = computed<Array<(value: any) => boolean | string>>(() => {
    return [
      (v: any) => !!(v && v.toString().trim()) || 'Обязательное поле',
      (v: any) => {
        if (!v) return true;
        return v.length <= 25 || 'Максимальная длина: 25 символов';
      },
    ];
  });

  const projectNumberValidationRules = computed<Array<(value: any) => boolean | string>>(() => {
    return [
      (v: any) => !!(v && v.toString().trim()) || 'Обязательное поле',
      (v: any) => {
        if (!v) return true;
        return v.length <= 50 || 'Максимальная длина: 50 символов';
      },
    ];
  });
  
  return {
    requiredRules,
    priceRules,
    innValidationRules,
    buyerValidationRules,
    sourceCommentValidationRules,
    contractValidationRules,
    projectNumberValidationRules,
  };
}
