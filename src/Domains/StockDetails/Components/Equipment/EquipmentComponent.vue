<template>
  <BaseModal v-model="localDialog" title="Выбор комплектации" max-width="1000px">
    <v-form ref="formRef" v-model="formValid">
      <div class="equipment-fields">
        <!-- Тип ТС -->
        <div class="equipment-field">
          <label class="field-label required">
            <FieldStatusIndicator status="active" />
            Тип ТС
          </label>
          <v-select
            v-model="equipmentStore.selectedType"
            :items="getFilteredItems('type')"
            :loading="equipmentStore.isLoadingTypes"
            item-text="name"
            item-value="uid"
            placeholder="Выберите тип ТС"
            dense
            outlined
            clearable
            :rules="[v => !!v || 'Обязательное поле']"
            @input="equipmentStore.handleTypeChange"
            class="select-available"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="type" />
            </template>
          </v-select>
        </div>

        <!-- Вид ТС -->
        <div class="equipment-field">
          <label class="field-label">
            <FieldStatusIndicator :status="getFieldStatus('kind')" />
            Вид ТС
          </label>
          <v-select
            v-model="equipmentStore.selectedKind"
            :items="getFilteredItems('kind')"
            :loading="equipmentStore.isLoadingKinds"
            :disabled="!equipmentStore.kindAvailable"
            item-text="name"
            item-value="uid"
            placeholder="Выберите вид ТС"
            dense
            outlined
            clearable
            @input="equipmentStore.handleKindChange"
            :class="getSelectClass('kind')"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="kind" />
            </template>
          </v-select>
        </div>

        <!-- Подвид ТС -->
        <div class="equipment-field">
          <label class="field-label">
            <FieldStatusIndicator :status="getFieldStatus('subKind')" />
            Подвид ТС
          </label>
          <v-select
            v-model="equipmentStore.selectedSubKind"
            :items="getFilteredItems('subKind')"
            :loading="equipmentStore.isLoadingSubKinds"
            :disabled="!equipmentStore.subKindAvailable"
            item-text="name"
            item-value="uid"
            placeholder="Выберите подвид ТС"
            dense
            outlined
            clearable
            @input="equipmentStore.handleSubKindChange"
            :class="getSelectClass('subKind')"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="subKind" />
            </template>
          </v-select>
        </div>

        <!-- Бренд (было "Марка") -->
        <div class="equipment-field">
          <label class="field-label required">
            <FieldStatusIndicator :status="getFieldStatus('brand')" />
            Бренд
          </label>
          <v-select
            v-model="equipmentStore.selectedBrand"
            :items="getFilteredItems('brand')"
            :loading="equipmentStore.isLoadingBrands"
            :disabled="!equipmentStore.brandAvailable"
            item-text="name"
            item-value="uid"
            placeholder="Выберите бренд"
            dense
            outlined
            clearable
            :rules="[v => !!v || 'Обязательное поле']"
            @input="equipmentStore.handleBrandChange"
            :class="getSelectClass('brand')"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="brand" />
            </template>
          </v-select>
        </div>

        <!-- Модель -->
        <div class="equipment-field">
          <label class="field-label required">
            <FieldStatusIndicator :status="getFieldStatus('model')" />
            Модель
          </label>
          <v-select
            v-model="equipmentStore.selectedModel"
            :items="getFilteredItems('model')"
            :loading="equipmentStore.isLoadingModels"
            :disabled="!equipmentStore.modelAvailable"
            item-text="name"
            item-value="uid"
            placeholder="Выберите модель"
            dense
            outlined
            clearable
            :rules="[v => !!v || 'Обязательное поле']"
            @input="equipmentStore.handleModelChange"
            :class="getSelectClass('model')"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="model" />
            </template>
          </v-select>
        </div>

        <!-- Комплектация (было разное название) -->
        <div class="equipment-field">
          <label class="field-label required">
            <FieldStatusIndicator :status="getFieldStatus('equipment')" />
            Комплектация
          </label>
          <v-select
            v-model="equipmentStore.selectedEquipment"
            :items="getFilteredItems('equipment')"
            :loading="equipmentStore.isLoadingEquipments"
            :disabled="!equipmentStore.equipmentAvailable"
            item-text="name"
            item-value="uid"
            placeholder="Выберите комплектацию"
            dense
            outlined
            clearable
            :rules="[v => !!v || 'Обязательное поле']"
            @input="equipmentStore.handleEquipmentChange"
            :class="getSelectClass('equipment')"
          >
            <template #prepend-item>
              <SelectSearchField filter-name="equipment" />
            </template>
          </v-select>
        </div>
      </div>
    </v-form>

    <template #actions>
      <v-btn outlined @click="resetFields">
        <v-icon left>mdi-refresh</v-icon>
        Сбросить
      </v-btn>
      <v-spacer />
      <v-btn
        color="primary"
        :disabled="!equipmentStore.isFormValid || equipmentStore.isSaving"
        :loading="equipmentStore.isSaving"
        @click="handleSave"
      >
        Добавить
      </v-btn>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { useEquipmentModal } from '@/Domains/StockDetails/Composables/Equipment/useEquipmentModal';
import BaseModal from '@/components/ui/BaseModal.vue';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';
import FieldStatusIndicator from '@/components/ui/FieldStatusIndicator.vue';

interface Props {
  value: boolean;
  itemUid: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  input: [value: boolean];
  saved: [];
  error: [];
}>();

const formRef = ref();
const formValid = ref(false);
const localDialog = ref(false);

const { equipmentStore, getFilteredItems, getFieldStatus, getSelectClass, resetAll } =
  useEquipmentModal();

watch(
  () => props.value,
  newValue => {
    localDialog.value = newValue;
    if (newValue) {
      resetAll();
      equipmentStore.loadTypes();
    }
  },
  { immediate: true }
);

watch(localDialog, newValue => {
  emit('input', newValue);
});

const resetFields = () => {
  resetAll();
  formRef.value?.resetValidation();
  equipmentStore.loadTypes();
};

const handleSave = async () => {
  if (!formRef.value?.validate() || !equipmentStore.isFormValid) return;

  try {
    const success = await equipmentStore.saveEquipment(props.itemUid);
    if (success) {
      emit('saved');
      localDialog.value = false;
    } else {
      emit('error');
    }
  } catch (error) {
    console.error('Ошибка при сохранении комплектации:', error);
    emit('error');
  }
};

onBeforeUnmount(() => {
  resetAll();
});
</script>

<style scoped lang="sass">
.equipment-fields
  display: grid
  grid-template-columns: repeat(2, 1fr)
  gap: 24px
  padding: 15px
  margin: 5px

  @media (max-width: 768px)
    grid-template-columns: 1fr

.equipment-field
  @include flex-col()

.field-label
  font-size: 14px
  font-weight: 500
  color: $alfa_friendly_background_hard
  margin-bottom: 8px
  display: flex
  align-items: center
  gap: 8px

  &.required::after
    content: ' *'
    color: $alfa_friendly_red

.select-available
  :deep(.v-input__control)
    border-color: $alfa_friendly_succes !important

  :deep(.v-field__outline)
    border-color: $alfa_friendly_succes !important
    border-width: 2px

.select-disabled
  :deep(.v-input__control)
    opacity: 0.6

:deep(.v-input)
  font-size: 14px

:deep(.v-select__selection)
  max-width: 30vw
</style>
