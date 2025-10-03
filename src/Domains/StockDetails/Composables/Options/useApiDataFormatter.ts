import { type Ref } from 'vue';
import type { CategoryOption } from '@/types/options';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';

interface FormState {
  [key: string]: any;
}

interface GroupedOptions {
  [categoryId: string]: CategoryOption[];
}

export function useApiDataFormatter(
  options: CategoryOption[],
  formState: Ref<FormState>,
  groupedOptions: Ref<GroupedOptions>,
  booleanFields: string[],
  getCategoryTitle: (categoryId: string) => string
) {
  const optionsStore = useOptionsStore();

  const findOptionValue = (sysname: string) => {
    const option = options.find(opt => opt.option_sysname === sysname);
    const value = formState.value[sysname];

    if (!option?.option_values?.length || !value) return null;

    return option.option_values.find(v => v.value === value);
  };

  const buildOptionObject = (name: string, value: any) => {
    return value ? { name: value.name, value: value.value } : null;
  };

  const buildCategorizedOptions = () => {
    const categoryOrder = [
      'main',
      'lights',
      'safety',
      'comfort',
      'exterior',
      'winter_options',
      'parking_assistance',
      'anti_theft_protection',
    ];

    const categorizedOptions = {};
    const excludedFields = [
      'owners_count',
      'mileage',
      'engine_hours',
      'description',
      'damage',
      'color',
      'keys_count',
      'condition_status',
      'interior_type',
      'wheels',
      'glasses',
    ];

    categoryOrder.forEach(categoryKey => {
      const categoryId = categoryKey.toUpperCase();

      if (groupedOptions.value[categoryId]) {
        const categoryTitle = getCategoryTitle(categoryId);
        const categoryOptions = {};

        groupedOptions.value[categoryId].forEach(option => {
          const sysname = option.option_sysname;
          const value = formState.value[sysname];

          if (excludedFields.includes(sysname)) {
            return;
          }

          if (booleanFields.includes(sysname)) {
            const optionName = option.option_name;
            categoryOptions[sysname] = {
              name: optionName,
              value: value === true ? true : null,
              value_description: value === true ? 'Есть' : null,
            };
          } else {
            if (value !== null && value !== '' && value !== undefined && value !== false) {
              if (option.option_values?.length) {
                const optionValue = option.option_values.find(v => v.value === value);
                categoryOptions[sysname] = optionValue?.name || value;
              } else {
                categoryOptions[sysname] = value;
              }
            } else {
              categoryOptions[sysname] = null;
            }
          }
        });

        categorizedOptions[categoryKey] = {
          name: categoryTitle,
          options: categoryOptions,
        };
      }
    });

    return categorizedOptions;
  };

  const prepareRequestData = () => {
    const colorOption = optionsStore.getColorOptions.find(c => c.uid === formState.value['color']);

    const keysCountOption = findOptionValue('keys_count');
    const conditionOption = findOptionValue('condition_status');
    const interiorOption = findOptionValue('interior_type');
    const wheelsOption = findOptionValue('wheels');
    const glassesOption = findOptionValue('glasses');

    const getNumericValue = (fieldName: string) => {
      const value = formState.value[fieldName];
      return value === null || value === '' ? null : Number(value);
    };

    const requestBody = {
      owners_count: getNumericValue('owners_count'),
      mileage: getNumericValue('mileage'),
      engine_hours: getNumericValue('engine_hours'),

      description: String(formState.value['description'] ?? ''),
      damage: formState.value['damage'] ?? null,

      color: colorOption
        ? {
            uid: colorOption.uid,
            name: colorOption.name,
          }
        : null,

      keys_count: buildOptionObject('keys_count', keysCountOption),
      condition_status: buildOptionObject('condition_status', conditionOption),
      interior_type: buildOptionObject('interior_type', interiorOption),
      wheels: buildOptionObject('wheels', wheelsOption),
      glasses: buildOptionObject('glasses', glassesOption),

      options: JSON.stringify(buildCategorizedOptions()),
      request: 'update-options',
    };

    return requestBody;
  };

  return {
    buildCategorizedOptions,
    prepareRequestData,
  };
}
