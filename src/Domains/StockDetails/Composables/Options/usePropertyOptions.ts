import { computed, ref } from 'vue';
import type { CategoryOption } from '@/types/options';
import { useCategoryOptions } from '@/Domains/StockDetails/Composables/Options/useCategoryOptions';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';
import SeizedPropertyOptionsService from '@/Domains/StockDetails/API/Options/SeizedPropertyOptionsService';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';
import { useFormState } from '@/Domains/StockDetails/Composables/Options/useFormState';
import { useApiDataFormatter } from '@/Domains/StockDetails/Composables/Options/useApiDataFormatter';

interface TabItem {
  id: string;
  title: string;
}

export function usePropertyOptions(options: CategoryOption[]) {
  const optionsStore = useOptionsStore();
  const isEditing = ref(false);
  const activeTabIndex = ref(0);
  const validationAttempted = ref(false);

  const { groupedOptions, getCategoryTitle, isArrayType, formatSelectItems } =
    useCategoryOptions(options);

  const {
    formState,
    booleanFields,
    initializeForm: initForm,
    handleFieldUpdate: updateField,
    resetForm,
  } = useFormState(options);

  const { prepareRequestData } = useApiDataFormatter(
    options,
    formState,
    groupedOptions,
    booleanFields,
    getCategoryTitle
  );

  // Табы для категорий
  const tabsList = computed<TabItem[]>(() => {
    return Object.keys(groupedOptions.value).map(categoryId => ({
      id: categoryId,
      title: getCategoryTitle(categoryId),
    }));
  });

  // Цвета для селекта
  const colorItems = computed(() => {
    return optionsStore.getColorOptions.map(color => ({
      text: color.name,
      value: color.uid,
    }));
  });

  // Получение первого кода цвета из составных цветов
  const getFirstColorCode = (colorCode: string) => {
    if (!colorCode) return '';
    return colorCode.split(',')[0];
  };

  // Устанавливаем вкладку MAIN по умолчанию
  const setMainTabAsActive = () => {
    const newTabs = tabsList.value;
    if (newTabs.length > 0) {
      const mainIndex = newTabs.findIndex(tab => tab.id === 'MAIN');
      if (mainIndex >= 0 && activeTabIndex.value !== mainIndex) {
        activeTabIndex.value = mainIndex;
      }
    }
  };

  const initializeForm = () => {
    initForm(isEditing.value);
    setMainTabAsActive();
  };

  // Обработка изменения полей
  const handleFieldUpdate = (sysname: string, value: any) => {
    updateField(sysname, value);
  };

  // Проверка валидности поля
  const isFieldInvalid = (item: any) => {
    if (!item.is_required || !validationAttempted.value) return false;

    if (item.option_sysname === 'color') return false;

    const value = formState.value[item.option_sysname];
    return (
      value === null ||
      value === undefined ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    );
  };

  // Сообщение об ошибке
  const getErrorMessage = (item: any) => {
    if (isFieldInvalid(item)) {
      return 'Обязательное поле';
    }
    return '';
  };

  // Валидация формы
  const validateForm = () => {
    validationAttempted.value = true;

    const requiredFields = options.filter(
      option => option.is_required && option.option_sysname !== 'color'
    );

    const invalidFields = requiredFields.filter(option => {
      const value = formState.value[option.option_sysname];
      return (
        value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
      );
    });

    if (invalidFields.length > 0) {
      const invalidField = invalidFields[0];
      const categoryId = invalidField.option_category;
      const tabIndex = tabsList.value.findIndex(tab => tab.id === categoryId);

      if (tabIndex !== -1) {
        activeTabIndex.value = tabIndex;
      }
      return false;
    }
    return true;
  };

  // Управление редактированием
  const startEditing = () => {
    isEditing.value = true;
    validationAttempted.value = false;
  };

  const cancelEditing = () => {
    isEditing.value = false;
    validationAttempted.value = false;
    resetForm();
    initializeForm();
  };

  // Сохранение изменений
  const saveChanges = async () => {
    try {
      if (!validateForm()) return;

      const propertyUid = CommonUtils.getPropertyUid(null);

      if (!propertyUid) {
        console.error('UID не найден в URL параметрах');
        return;
      }

      const requestData = prepareRequestData();
      await SeizedPropertyOptionsService.updatePropertyOptions(propertyUid, requestData);

      isEditing.value = false;
      validationAttempted.value = false;
      return true;
    } catch (error) {
      console.error('Ошибка при сохранении:', error);
      throw error;
    }
  };

  return {
    // Состояние
    formState,
    isEditing,
    activeTabIndex,
    validationAttempted,
    // Вычисляемые свойства
    tabsList,
    groupedOptions,
    colorItems,

    // Методы
    initializeForm,
    handleFieldUpdate,
    isFieldInvalid,
    getErrorMessage,
    validateForm,
    startEditing,
    cancelEditing,
    saveChanges,
    isArrayType,
    formatSelectItems,
    getFirstColorCode,
  };
}
