<template>
  <div v-if="canViewPerformance" class="table-content">
    <v-snackbar v-model="showEditHint" :timeout="3000" color="info" location="top">
      Чтобы редактировать данные, нажмите кнопку "Редактировать"
      <template v-slot:actions>
        <v-btn
            :disabled="!canEditPerformance"
            color="white"
            variant="text"
            @click="startEditing"
        >
          <v-icon left>{{ canEditPerformance ? 'mdi-pencil' : 'mdi-lock' }}</v-icon>
          Редактировать
        </v-btn>
        <v-btn color="white" variant="text" @click="showEditHint = false"> Закрыть </v-btn>
      </template>
    </v-snackbar>

    <v-snackbar v-model="showSuccessNotification" :timeout="3000" color="success" location="top">
      Данные успешно сохранены
    </v-snackbar>

    <PropertyEditorToolbar
        v-if="hasVehicleType"
        :is-editing="isEditing"
        :is-saving="optionsStore.isSaving"
        :is-form-valid="isFormValid"
        :can-edit="canEditPerformance"
        @edit="startEditing"
        @save="saveForm"
        @cancel="cancelEditing"
    />

    <v-form ref="formRef" v-model="formValid">
      <v-card v-if="hasVehicleType && optionsStore.getOptions.length && tabsList.length > 0">
        <v-tabs
            v-model="activeTabIndex"
            color="primary"
            align-tabs="start"
            :mandatory="true"
            :selected-class="'v-tab--selected'"
        >
          <v-tab v-for="(tab, index) in tabsList" :key="index" :value="index">
            {{ tab.title }}
          </v-tab>
        </v-tabs>

        <v-card-text>
          <div v-for="(tab, index) in tabsList" :key="tab.id">
            <div v-show="activeTabIndex === index" class="section-block">
              <div class="section-items-grid">
                <div
                    v-for="item in groupedOptions[tab.id]"
                    :key="item.option_sysname"
                    :class="{
                    'full-width-row': item.option_sysname === 'description',
                    'compact-row': item.option_sysname !== 'description',
                  }"
                >
                  <div class="compact-label">
                    {{ item.option_name }}
                    <span
                        v-if="item.is_required && item.option_sysname != 'color'"
                        class="required-field"
                    >*</span
                    >
                  </div>

                  <div
                      :class="{
                      'full-width-value': item.option_sysname === 'description',
                      'compact-value': item.option_sysname !== 'description',
                    }"
                      @mousedown="!isEditing && handleReadOnlyFieldClick()"
                  >
                    <!-- Form fields logic remains the same -->
                    <v-select
                        v-if="item.option_sysname === 'color'"
                        v-model="formState[item.option_sysname]"
                        :items="colorItems"
                        :disabled="!isEditing"
                        density="comfortable"
                        item-title="text"
                        item-value="value"
                        clearable
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                    >
                      <template #prepend-inner>
                        <div
                            class="color-preview mr-2"
                            :style="{
                            backgroundColor: getFirstColorCode(
                              optionsStore.getColorOptions.find(
                                c => c.uid === formState[item.option_sysname]
                              )?.code
                            ),
                            width: '20px',
                            height: '20px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                          }"
                        />
                      </template>
                    </v-select>

                    <v-select
                        v-else-if="isArrayType(item.input_type) && item.option_values.length"
                        v-model="formState[item.option_sysname]"
                        :items="formatSelectItems(item.option_values)"
                        :disabled="!isEditing"
                        density="comfortable"
                        item-title="text"
                        item-value="value"
                        :key="`select-${item.option_sysname}-${formState[item.option_sysname]}`"
                        :error="isFieldInvalid(item)"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                    />

                    <v-checkbox
                        v-else-if="item.input_type === 'bool'"
                        v-model="formState[item.option_sysname]"
                        :disabled="!isEditing"
                        density="comfortable"
                        hide-details
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                    />

                    <v-text-field
                        v-else-if="item.option_sysname === 'owners_count'"
                        v-model="formState[item.option_sysname]"
                        type="text"
                        maxlength="2"
                        :disabled="!isEditing"
                        density="comfortable"
                        :placeholder="
                        getPlaceholderText('Количество владельцев', 'Введите число (макс. 99)')
                      "
                        :rules="[numericValidations.numeric]"
                        :error="isFieldInvalid(item)"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                        @keypress="numericValidations.filterNumericInput"
                        @paste="e => handleNumericPaste(e, item.option_sysname)"
                    />

                    <v-text-field
                        v-else-if="item.option_sysname === 'mileage'"
                        v-model="formState[item.option_sysname]"
                        type="text"
                        maxlength="8"
                        :disabled="!isEditing"
                        density="comfortable"
                        :placeholder="
                        getPlaceholderText('Пробег', 'Введите пробег (макс. 99 999 999)')
                      "
                        :rules="[numericValidations.numeric]"
                        :error="isFieldInvalid(item)"
                        :hint="showMileageWarning ? warningMessages.mileage : ''"
                        :persistent-hint="showMileageWarning"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleMileageUpdate(item.option_sysname, value)"
                        @keypress="numericValidations.filterNumericInput"
                        @paste="e => handleNumericPaste(e, item.option_sysname)"
                    />

                    <v-text-field
                        v-else-if="item.option_sysname === 'engine_hours'"
                        v-model="formState[item.option_sysname]"
                        type="text"
                        maxlength="8"
                        :disabled="!isEditing"
                        density="comfortable"
                        :placeholder="
                        getPlaceholderText('Наработка', 'Введите наработку (макс. 99 999 999)')
                      "
                        :rules="[numericValidations.numeric]"
                        :error="isFieldInvalid(item)"
                        :hint="showEngineHoursWarning ? warningMessages.engineHours : ''"
                        :persistent-hint="showEngineHoursWarning"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="
                        value => handleEngineHoursUpdate(item.option_sysname, value)
                      "
                        @keypress="numericValidations.filterNumericInput"
                        @paste="e => handleNumericPaste(e, item.option_sysname)"
                    />

                    <v-text-field
                        v-else-if="item.input_type === 'int'"
                        v-model="formState[item.option_sysname]"
                        type="text"
                        :disabled="!isEditing"
                        density="comfortable"
                        :placeholder="getPlaceholderText('Число', 'Введите число')"
                        :rules="[numericValidations.numeric]"
                        :error="isFieldInvalid(item)"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                        @keypress="numericValidations.filterNumericInput"
                        @paste="e => handleNumericPaste(e, item.option_sysname)"
                    />

                    <v-textarea
                        v-else-if="item.option_sysname === 'description'"
                        v-model="formState[item.option_sysname]"
                        :disabled="!isEditing"
                        :counter="10000"
                        maxlength="10000"
                        :placeholder="
                        getPlaceholderText('Описание', 'Введите описание (макс. 10000 символов)')
                      "
                        :rows="3"
                        density="comfortable"
                        :error="isFieldInvalid(item)"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                    />

                    <v-text-field
                        v-else
                        v-model="formState[item.option_sysname]"
                        :disabled="!isEditing"
                        density="comfortable"
                        :placeholder="getPlaceholderText('Значение', 'Введите значение')"
                        :error="isFieldInvalid(item)"
                        :error-messages="getErrorMessage(item)"
                        @update:model-value="value => handleFieldUpdate(item.option_sysname, value)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card v-else class="empty-state-card">
        <v-card-text class="text-center pa-8">
          <v-icon size="64" color="grey-lighten-1" class="mb-4">mdi-car-off</v-icon>
          <div class="text-h6 mb-2">Опции недоступны</div>
          <div class="text-body-2 text-grey">
            Укажите тип транспортного средства для отображения доступных опций
          </div>
        </v-card-text>
      </v-card>
    </v-form>
  </div>
  <div v-else>
    <AccessRestricted />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, PropType, ref, watch } from 'vue';
import PropertyEditorToolbar from '@/components/ui/PropertyEditorToolbar.vue';
import type { CategoryOption } from '@/types/options';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';
import { usePropertyOptions } from '@/Domains/StockDetails/Composables/Options/usePropertyOptions';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { vehicleType } from '@/Domains/StockDetails/API/Main/SeizedPropertyDetailService';
import { numericValidations, warningMessages } from '@/utils/numericValidations';
import AccessRestricted from '@/components/ui/banners/AccessRestricted.vue';

const props = defineProps({
  options: {
    type: Array as PropType<CategoryOption[]>,
    required: true,
  },
});

const optionsStore = useOptionsStore();
const { can } = usePermissions();

// --- ПРОВЕРКИ ПРАВ ---
const canViewPerformance = computed(() => can('card_sp:general:performance:view'));
const canEditPerformance = computed(() => can('card_sp:general:performance:edit'));

const showEditHint = ref(false);
const showSuccessNotification = ref(false);
const formRef = ref(null);
const formValid = ref(true);
const showMileageWarning = ref(false);
const showEngineHoursWarning = ref(false);

const hasVehicleType = computed(() => vehicleType.value !== null);

const getPlaceholderText = (neutralText: string, editableText: string) => {
  return canEditPerformance.value ? editableText : neutralText;
};

const handleMileageUpdate = (field: string, value: any) => {
  handleFieldUpdate(field, value);
  showMileageWarning.value = numericValidations.checkThresholds.mileage(value);
};

const handleEngineHoursUpdate = (field: string, value: any) => {
  handleFieldUpdate(field, value);
  showEngineHoursWarning.value = numericValidations.checkThresholds.engineHours(value);
};

const handleNumericPaste = (e: ClipboardEvent, fieldName: string) => {
  e.preventDefault();
  const text = e.clipboardData?.getData('text');
  if (text) {
    const cleanedValue = numericValidations.cleanNumericPaste(text);
    formState.value[fieldName] = cleanedValue;

    if (fieldName === 'mileage') {
      handleMileageUpdate(fieldName, cleanedValue);
    } else if (fieldName === 'engine_hours') {
      handleEngineHoursUpdate(fieldName, cleanedValue);
    } else {
      handleFieldUpdate(fieldName, cleanedValue);
    }
  }
};

const {
  formState,
  isEditing,
  activeTabIndex,
  tabsList,
  groupedOptions,
  colorItems,
  getFirstColorCode,
  initializeForm,
  handleFieldUpdate,
  isFieldInvalid,
  getErrorMessage,
  startEditing,
  cancelEditing,
  saveChanges,
  isArrayType,
  formatSelectItems,
} = usePropertyOptions(props.options);

const hasErrors = computed(() => {
  if (!hasVehicleType.value) return false;
  for (const tabId in groupedOptions.value) {
    const options = groupedOptions.value[tabId] || [];
    for (const item of options) {
      if (isFieldInvalid(item)) {
        return true;
      }
    }
  }
  return false;
});

const isFormValid = computed(() => {
  return formValid.value && !hasErrors.value;
});

const saveForm = async () => {
  console.log('saveForm called', {
    canEditPerformance: canEditPerformance.value,
    formRef: formRef.value,
    isFormValid: isFormValid.value
  });

  if (!canEditPerformance.value) {
    console.log('Cannot edit - no permission');
    return;
  }

  if (formRef.value) {
    const isValid = formRef.value.validate();

    if (isValid && !hasErrors.value) {
      try {
        const result = await saveChanges();

        if (result === true) {
          showSuccessNotification.value = true;
        }
      } catch (error) {
        console.error('Ошибка при сохранении:', error);
      }
    } else {
      console.log('Form validation failed or has errors');
    }
  } else {
    console.log('formRef is null');
  }
};
const handleReadOnlyFieldClick = () => {
  if (!isEditing.value) {
    showEditHint.value = true;
  }
};

watch(
    () => props.options,
    () => {
      if (hasVehicleType.value) {
        initializeForm();
      }
    },
    { deep: true }
);

onMounted(() => {
  if (hasVehicleType.value) {
    initializeForm();
  }
});

const origStartEditing = startEditing;
startEditing = () => {
  if (!canEditPerformance.value) return;
  origStartEditing();
};

const origCancelEditing = cancelEditing;
cancelEditing = () => {
  origCancelEditing();
};
</script>

<style scoped lang="sass">
@import 'styles/options-component.sass'
</style>
