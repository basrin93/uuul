import { ref, nextTick } from 'vue';
import type { CategoryOption } from '@/types/options';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';

interface FormState {
  [key: string]: any;
}

export function useFormState(options: CategoryOption[]) {
  const optionsStore = useOptionsStore();
  const formState = ref<FormState>({});
  const initialFormFilled = ref(false);

  const booleanFields = [
    'fog_lights',
    'led_headlights',
    'xenon_headlights',
    'led_running_lights',
    'automatic_headlights',
    'automatic_light_switching',
    'abs',
    'esp',
    'isofix',
    'airbags',
    'auto_brake_system',
    'hill_start_assist',
    'tire_pressure_control',
    'door_closers',
    'leather_seats',
    'cruise_control',
    'panoramic_roof',
    'power_steering',
    'air_conditioner',
    'athermal_glazing',
    'electric_mirrors',
    'electric_sunroof',
    'rear_disc_brakes',
    'multimedia_system',
    'electric_trunk_lid',
    'drivers_seat_memory',
    'rear_center_armrest',
    'rear_window_tinting',
    'automatic_windshield',
    'front_center_armrest',
    'keyless_entry_system',
    'rear_electric_windows',
    'electric_parking_brake',
    'front_electric_windows',
    'front_seat_ventilation',
    'steering_column_adjustment',
    'multifunction_steering_wheel',
    'leather_trimmed_steering_wheel',
    'additional_crankcase_protection',
    'electrically_adjustable_front_seats',
    'two_mufflers',
    'chrome_tip_muffler',
    'is_painted_in_color',
    'windshield_heating',
    'side_mirror_heating',
    'steering_wheel_heating',
    'heated_front_rear_seats',
    'heated_windscreen_nozzles',
    'surround_camera',
    'rear_view_camera',
    'rear_park_sensors',
    'front_park_sensors',
    'auto_parking_system',
    'signaling',
    'immobilizer',
    'central_locking',
  ];

  const isArrayType = (inputType: string) => {
    return inputType === 'array[object]' || inputType === 'array[string]';
  };

  const formatSelectItems = (optionValues: any[]) => {
    return optionValues.map(item => ({
      text: item.name,
      value: item.value,
    }));
  };

  const parseOptionsFromStore = () => {
    const allValues = optionsStore.getAllValues;
    let optionsObj = {};

    try {
      if (allValues.options) {
        const parsedOptions =
          typeof allValues.options === 'string' ? JSON.parse(allValues.options) : allValues.options;

        Object.values(parsedOptions).forEach((category: any) => {
          if (category.options) {
            Object.assign(optionsObj, category.options);
          }
        });
      }
    } catch (e) {
      // Игнорируем ошибку парсинга
    }

    return optionsObj;
  };

  const findValueInSelectItems = (formattedItems: any[], searchValue: any) => {
    if (searchValue === undefined || searchValue === null) return null;

    const matchByValue = formattedItems.find(item => item.value === searchValue);
    if (matchByValue) {
      return matchByValue.value;
    }

    if (typeof searchValue === 'string') {
      const textValue = searchValue.toLowerCase();
      const matchByText = formattedItems.find(
        item =>
          String(item.text).toLowerCase() === textValue ||
          String(item.text).toLowerCase().includes(textValue) ||
          textValue.includes(String(item.text).toLowerCase())
      );
      if (matchByText) {
        return matchByText.value;
      }
    }

    return null;
  };

  const initializeArrayField = (option: CategoryOption, optionsObj: any, allValues: any) => {
    if (!isArrayType(option.input_type) || !option.option_values?.length) {
      return null;
    }

    const sysname = option.option_sysname;
    const formattedItems = formatSelectItems(option.option_values);
    const problematicFields = ['wheels_type', 'wheels_size'];

    let foundValue = findValueInSelectItems(formattedItems, option.value);

    if (!foundValue && optionsObj[sysname] !== undefined && optionsObj[sysname] !== null) {
      foundValue = findValueInSelectItems(formattedItems, optionsObj[sysname]);
    }

    if (!foundValue && !problematicFields.includes(sysname) && allValues[sysname] !== undefined) {
      foundValue = findValueInSelectItems(formattedItems, allValues[sysname]);
    }

    return foundValue;
  };

  const initializeRegularField = (option: CategoryOption, allValues: any) => {
    const sysname = option.option_sysname;

    if (option.value !== undefined && option.value !== null) {
      return option.value;
    }

    if (allValues[sysname] !== undefined && allValues[sysname] !== null) {
      if (option.input_type === 'bool') {
        if (typeof allValues[sysname] === 'object' && allValues[sysname].value !== undefined) {
          return allValues[sysname].value;
        } else {
          return Boolean(allValues[sysname]);
        }
      } else if (option.input_type === 'int') {
        if (
          allValues[sysname] === null ||
          allValues[sysname] === undefined ||
          allValues[sysname] === ''
        ) {
          return null;
        } else {
          return Number(allValues[sysname]);
        }
      } else {
        return allValues[sysname];
      }
    }

    if (option.input_type === 'int' || option.input_type === 'bool') {
      return null;
    }

    return null;
  };

  const initializeSpecialFields = (newState: FormState, allValues: any) => {
    ['owners_count', 'mileage', 'engine_hours'].forEach(field => {
      if (allValues[field] !== undefined) {
        if (
          allValues[field] === null ||
          allValues[field] === undefined ||
          allValues[field] === ''
        ) {
          newState[field] = null;
        } else {
          newState[field] = Number(allValues[field]);
        }
      }
    });

    if (allValues.description !== undefined) {
      newState.description = allValues.description || '';
    }

    if (allValues.color?.uid) {
      newState.color = allValues.color.uid;
    }

    if (allValues.keys_count?.value) {
      newState.keys_count = allValues.keys_count.value;
    }

    if (allValues.condition_status?.value) {
      newState.condition_status = allValues.condition_status.value;
    }

    if (allValues.interior_type?.value) {
      newState.interior_type = allValues.interior_type.value;
    }

    if (allValues.wheels?.value) {
      newState.wheels = allValues.wheels.value;
    }

    if (allValues.glasses?.value) {
      newState.glasses = allValues.glasses.value;
    }
  };

  const initializeForm = (isEditing: boolean) => {
    if (initialFormFilled.value && isEditing) {
      return;
    }

    const newState: FormState = {};
    const allValues = optionsStore.getAllValues;
    const optionsObj = parseOptionsFromStore();

    options.forEach(option => {
      const sysname = option.option_sysname;

      if (isArrayType(option.input_type) && option.option_values?.length > 0) {
        newState[sysname] = initializeArrayField(option, optionsObj, allValues);
      } else {
        newState[sysname] = initializeRegularField(option, allValues);
      }
    });

    initializeSpecialFields(newState, allValues);

    formState.value = { ...newState };
    nextTick(() => {
      initialFormFilled.value = true;
    });
  };

  const handleFieldUpdate = (sysname: string, value: any) => {
    const option = options.find(opt => opt.option_sysname === sysname);
    if (!option) return;

    let processedValue = null;

    if (value === null || value === '') {
      processedValue = null;
    } else {
      switch (option.input_type) {
        case 'array[object]':
          processedValue = value;
          break;
        case 'int':
          processedValue = value === '' ? null : Number(value);
          break;
        case 'bool':
          processedValue = value === true ? true : null;
          break;
        default:
          processedValue = String(value).trim();
      }
    }

    formState.value[sysname] = processedValue;

    const optionIndex = options.findIndex(opt => opt.option_sysname === sysname);
    if (optionIndex > -1) {
      options[optionIndex].value = processedValue;
    }
  };

  const resetForm = () => {
    initialFormFilled.value = false;
  };

  return {
    formState,
    booleanFields,
    initializeForm,
    handleFieldUpdate,
    resetForm,
    isArrayType,
    formatSelectItems,
  };
}
