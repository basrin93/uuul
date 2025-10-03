<template>
  <v-row>
    <v-col cols="12">
      <label class="field-label">Тип покупателя <span class="required">*</span></label>
      <v-radio-group v-model="selectedValue" row>
        <v-radio
          v-for="type in buyerTypes"
          :key="type.value"
          :value="type.value"
          :label="type.text"
        />
      </v-radio-group>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const buyerTypes = [
  { value: 'individual', text: 'Физическое лицо' },
  { value: 'sole_proprietor', text: 'Индивидуальный предприниматель' },
  { value: 'legal_entity', text: 'Юридическое лицо' },
  { value: 'non_resident', text: 'Нерезидент' },
];

const props = defineProps({
  value: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['input']);

const selectedValue = ref(props.value);

watch(selectedValue, newValue => {
  emit('input', newValue);
});

watch(
  () => props.value,
  newValue => {
    selectedValue.value = newValue;
  }
);
</script>

<style lang="sass" scoped>
.field-label
  display: block
  font-size: 14px
  color: rgba(0, 0, 0, 0.6)
  margin-bottom: 8px
  font-weight: 400

  .required
    color: #f44336
</style>
