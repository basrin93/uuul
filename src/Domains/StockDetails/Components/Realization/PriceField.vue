<template>
  <div class="price-field">
    <v-text-field
      ref="inputRef"
      v-model="value"
      :error-messages="errorMessage"
      :error="hasError"
      outlined
      dense
      type="text"
      inputmode="numeric"
      hide-details="auto"
      @blur="handleBlur"
      :class="{ 'price-field--error': hasError, 'price-field--valid': isValid && isDirty }"
    >
    </v-text-field>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { usePriceField } from '@/Domains/StockDetails/Composables/Realization/usePriceField';

interface Props {
  name: string;
  initialValue?: string | number | null;
  required?: boolean;
  min?: number;
  max?: number;
  showDebugInfo?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  required: true,
  min: 100000,
  max: 999999999,
  showDebugInfo: false,
});

// Инициализируем композабл для поля цены
const {
  inputRef,
  value,
  displayValue,
  numericValue,
  errorMessage,
  hasError,
  isValid,
  isDirty,
  handleBlur,
  hint,
  validateField,
} = usePriceField({
  name: props.name,
  initialValue: props.initialValue,
  required: props.required,
  min: props.min,
  max: props.max,
});

const emit = defineEmits(['update:value', 'validation-change']);

// Отслеживаем изменения числового значения и передаём в родительский компонент
watch(numericValue, (newValue) => {
  emit('update:value', newValue);
  emit('validation-change', isValid.value, newValue);
}, { immediate: true });
</script>

<style lang="sass" scoped>
.price-field
  .v-text-field
    // Стили для поля ввода
    ::v-deep .v-input__control
      .v-input__slot
        // Специальные стили для поля цены
        .v-text-field__slot
          input
            font-variant-numeric: tabular-nums // Моноширинные цифры

  // Состояния валидации
  &--error
    ::v-deep .v-text-field__details .v-messages
      color: #f44336

  &--valid
    ::v-deep .v-input__control .v-input__slot
      border-color: #4caf50
</style>