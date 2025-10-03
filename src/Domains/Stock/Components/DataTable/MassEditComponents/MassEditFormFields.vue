<template>
  <div class="fields-form">
    <div v-if="massEditStore.selectedFieldCodes.includes('status')" class="form-field">
      <h4 class="field-label">Статус</h4>
      <v-select
          v-model="massEditStore.formState.status"
          :items="getSelectedStatuses"
          item-title="name"
          item-value="code"
          placeholder="Выберите статус"
          outlined
          dense
          :loading="massEditStore.isStatusLoading"
          return-object
      >
        <template v-slot:selection="{ item }">
          {{ item.name }}
          <span v-if="!item.isAvailableForAll" class="partial-available">
            (доступен не для всех записей)
          </span>
        </template>
        <template v-slot:item="{ item }">
          <v-list-item-title>
            {{ item.name }}
            <span v-if="!item.isAvailableForAll" class="partial-available">
              (доступен не для всех записей)
            </span>
          </v-list-item-title>
        </template>
      </v-select>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('responsible_user')" class="form-field">
      <h4 class="field-label">Ответственный</h4>
      <v-select
          v-model="massEditStore.formState.responsible_user"
          :items="filteredUsers"
          item-title="name"
          item-value="uid"
          placeholder="Выберите ответственного"
          outlined
          dense
          class="user-select"
          :loading="massEditStore.isUsersLoading"
          @click="loadUsersOnClick"
          return-object
      >
        <template v-slot:prepend-item>
          <SelectSearchField filter-name="responsible_user" />
        </template>
        <template v-slot:selection="{ item }">
          <div class="selection-content">
            <span>{{ item.name }}</span>
            <span v-if="item.city" class="city-label"> ({{ item.city }}) </span>
          </div>
        </template>
        <template v-slot:item="{ item }">
          <div class="item-content">
            <v-list-item-title class="user-name">
              {{ item.name }}
            </v-list-item-title>
            <v-list-item-subtitle v-if="item.city" class="user-city">
              {{ item.city }}
            </v-list-item-subtitle>
          </div>
        </template>
      </v-select>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('keys_count')" class="form-field">
      <h4 class="field-label">Количество ключей</h4>
      <v-select
          v-model="massEditStore.formState.keys_count"
          :items="massEditStore.keysCountOptions"
          item-title="text"
          item-value="value"
          placeholder="Выберите количество ключей"
          outlined
          dense
          :loading="massEditStore.isKeysCountLoading"
          @click="loadKeysCountOnClick"
      ></v-select>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('owners_count')" class="form-field">
      <h4 class="field-label">Количество владельцев</h4>
      <v-text-field
          v-model="massEditStore.formState.owners_count"
          placeholder="Введите количество владельцев (макс. 99)"
          outlined
          dense
          type="text"
          maxlength="2"
          :rules="ownersCountRules"
          @keypress="filterNumericInput"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('mileage')" class="form-field">
      <h4 class="field-label">Пробег (км)</h4>
      <v-text-field
          v-model="massEditStore.formState.mileage"
          placeholder="Введите пробег (макс. 99 999 999)"
          outlined
          dense
          type="text"
          maxlength="8"
          :rules="mileageRules"
          @keypress="filterNumericInput"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('engine_hours')" class="form-field">
      <h4 class="field-label">Наработка (м/ч)</h4>
      <v-text-field
          v-model="massEditStore.formState.engine_hours"
          placeholder="Введите наработку (макс. 99 999 999)"
          outlined
          dense
          type="text"
          maxlength="8"
          :rules="numericRules"
          @keypress="filterNumericInput"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('realization_cost')" class="form-field">
      <h4 class="field-label">Цена реализации</h4>
      <v-text-field
          v-model="massEditStore.formState.realization_cost"
          placeholder="Введите цену реализации (макс. 999 999 999)"
          outlined
          dense
          type="text"
          maxlength="9"
          :rules="numericRules"
          @keypress="filterNumericInput"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('restrictions')" class="form-field">
      <h4 class="field-label">Ограничения</h4>
      <v-select
          v-model="massEditStore.formState.restrictions"
          :items="massEditStore.restrictionOptions"
          item-title="text"
          item-value="value"
          placeholder="Есть ограничения?"
          outlined
          dense
      ></v-select>
      <v-alert type="warning" dense text class="mt-2">
        При сохранении в выбранных записях будет установлено значение
        {{
          massEditStore.formState.restrictions === true
              ? '"Да"'
              : massEditStore.formState.restrictions === false
                  ? '"Нет"'
                  : 'выбранное вами'
        }}
      </v-alert>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('registration_status')" class="form-field">
      <h4 class="field-label">Статус постановки на учет</h4>
      <v-select
          v-model="massEditStore.formState.registration_status"
          :items="massEditStore.registrationStatusOptions"
          item-text="name"
          item-value="value"
          placeholder="Выберите статус регистрации"
          outlined
          dense
          :loading="massEditStore.isRegistrationStatusLoading"
          @click="loadRegistrationStatusOnClick"
      ></v-select>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('Avito')" class="form-field">
      <h4 class="field-label">Авито</h4>
      <v-text-field
          v-model="massEditStore.formState.Avito"
          placeholder="Ссылка на объявление"
          outlined
          dense
          type="url"
          :rules="[v => ValidatorsService.getIsUrlValidAndRetutnError(v)]"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('Drom')" class="form-field">
      <h4 class="field-label">Дром</h4>
      <v-text-field
          v-model="massEditStore.formState.Drom"
          placeholder="Ссылка на объявление"
          outlined
          dense
          type="url"
          :rules="[v => ValidatorsService.getIsUrlValidAndRetutnError(v)]"
      ></v-text-field>
    </div>

    <div v-if="massEditStore.selectedFieldCodes.includes('Alfaleasing')" class="form-field">
      <h4 class="field-label">Альфа-лизинг</h4>
      <v-text-field
          v-model="massEditStore.formState.Alfaleasing"
          placeholder="Ссылка на объявление"
          outlined
          dense
          type="url"
          :rules="[v => ValidatorsService.getIsUrlValidAndRetutnError(v)]"
      ></v-text-field>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';
import ValidatorsService from '@/Domains/StockDetails/Utils/ValidatorsService';
import { canEditStatus } from '@/Domains/Stock/Utils/canEditStatus';
import type { SelectedItemStatus } from '@/types';

const props = defineProps({
  selectedItems: {
    type: Array,
    default: () => [],
  },
  selectedStatuses: {
    type: Array as () => SelectedItemStatus[],
    default: () => [],
  },
});

const massEditStore = inject('massEditStore');
const numericRules = inject('numericRules');
const ownersCountRules = inject('ownersCountRules');
const filteredUsers = inject('getFilteredUsers');
const loadUsersOnClick = inject('loadUsersOnClick');
const loadKeysCountOnClick = inject('loadKeysCountOnClick');
const loadRegistrationStatusOnClick = inject('loadRegistrationStatusOnClick');
const filterNumericInput = inject('filterNumericInput');
const mileageRules = inject('mileageRules');

const getSelectedStatuses = computed<SelectedItemStatus[]>(() => {
  if (canEditStatus(props.selectedStatuses)) {
    const selectedStatus = {
      name: props.selectedStatuses[0].status,
      code: props.selectedStatuses[0].statusCode,
      isAvailableForAll: true,
    };

    massEditStore.formState.status = selectedStatus;

    return [selectedStatus, ...massEditStore.statusOptions];
  }

  return [];
});
</script>

<style lang="sass" scoped>
@import "../styles/massEditSidebar"

.selection-content
  display: flex
  align-items: center
  gap: 8px

.city-label
  color: #666
  font-size: 0.9em

.item-content
  width: 100%

.user-name
  font-weight: 500

.user-city
  color: #666
  font-size: 0.85em
</style>