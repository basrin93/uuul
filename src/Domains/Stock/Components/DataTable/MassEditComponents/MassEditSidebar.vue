<template>
  <div class="mass-edit-sidebar" :class="{ open: isOpen }">
    <div class="sidebar-header">
      <h2 class="header-title">Массовая обработка ({{ itemsCount }})</h2>
      <v-btn icon @click="$emit('close')">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </div>

    <div class="sidebar-tabs">
      <v-btn
          variant="text"
          :class="{ 'active-tab': activeTab === 'action' }"
          @click="$emit('set-tab', 'action')"
          class="tab-button"
      >
        Действие
      </v-btn>
      <v-btn
          variant="text"
          :class="{ 'active-tab': activeTab === 'fields' }"
          @click="$emit('set-tab', 'fields')"
          :disabled="actionType !== 'edit'"
          class="tab-button"
      >
        Выбор полей
      </v-btn>
      <v-btn
          variant="text"
          :class="{ 'active-tab': activeTab === 'values' }"
          @click="$emit('set-tab', 'values')"
          :disabled="actionType !== 'edit' || !hasSelectedFields"
          class="tab-button"
      >
        Обработка
      </v-btn>
    </div>

    <div class="sidebar-content">
      <!-- Вкладка выбора действия -->
      <div v-if="activeTab === 'action'">
        <div class="action-selection">
          <h3 class="action-title">Выберите действие:</h3>

          <v-radio-group
              v-model="selectedAction"
              @update:model-value="handleActionChange"
              hide-details
          >
            <!-- Опция "Переоценка" с проверкой прав -->
            <div class="action-option" :class="{ 'disabled-option': !canPerformRevaluation }">
              <v-radio value="revaluation" :disabled="!canPerformRevaluation" hide-details>
                <template #label>
                  <div class="action-label">
                    <v-icon class="mr-2" :color="canPerformRevaluation ? 'primary' : 'grey-darken-1'">
                      {{ canPerformRevaluation ? 'mdi-calculator-variant' : 'mdi-lock' }}
                    </v-icon>
                    <div>
                      <div class="action-title">Переоценка</div>
                      <div class="action-description">
                        Автоматическое обновление стоимости объектов
                      </div>
                    </div>
                  </div>
                </template>
              </v-radio>
            </div>

            <!-- Опция "Обработка полей" с проверкой прав -->
            <div class="action-option" :class="{ 'disabled-option': !canPerformEdit }">
              <v-radio value="edit" :disabled="!canPerformEdit" hide-details>
                <template #label>
                  <div class="action-label">
                    <v-icon class="mr-2" :color="canPerformEdit ? 'primary' : 'grey-darken-1'">
                      {{ canPerformEdit ? 'mdi-pencil-outline' : 'mdi-lock' }}
                    </v-icon>
                    <div>
                      <div class="action-title">Обработка полей</div>
                      <div class="action-description">
                        Массовое изменение характеристик объектов
                      </div>
                    </div>
                  </div>
                </template>
              </v-radio>
            </div>
          </v-radio-group>
        </div>

        <div class="actions-row">
          <v-btn
              v-if="actionType === 'edit' && canPerformEdit"
              color="primary"
              @click="handleNextFromAction"
              class="next-button"
          >
            Далее
            <v-icon right>mdi-chevron-right</v-icon>
          </v-btn>

          <v-btn
              v-if="actionType === 'revaluation' && canPerformRevaluation"
              color="primary"
              @click="handleSave"
              :disabled="isSaving || saveButtonDisabled"
              :loading="isSaving"
              class="revaluation-button"
          >
            <v-icon left>mdi-calculator-variant</v-icon>
            Переоценить
          </v-btn>
        </div>
      </div>

      <!-- Вкладка выбора полей (только для редактирования) -->
      <div v-if="activeTab === 'fields'" class="fields-tab-container">
        <div class="fields-scrollable-content">
          <div class="back-button-container">
            <v-btn icon variant="text" @click="$emit('set-tab', 'action')" class="back-button">
              <v-icon>mdi-chevron-left</v-icon>
            </v-btn>
            <h3 class="values-title">Выбор полей</h3>
          </div>

          <div v-if="massEditStore.isLoading" class="loading-container">
            <v-progress-circular indeterminate color="primary" />
          </div>

          <div class="field-list">
            <div v-for="field in wrappedFields" :key="field.code" class="field-item">
              <div class="checkbox-wrapper">
                <v-checkbox
                    v-model="massEditStore.selectedFieldCodes"
                    :value="field.code"
                    :label="field.value"
                    :disabled="itemsCount > 1 && !field.massChange"
                    hide-details
                    density="compact"
                />
              </div>
              <div v-if="itemsCount > 1 && !field.massChange" class="field-disabled-hint">
                <div class="custom-tooltip-wrapper">
                  <v-icon
                      color="grey"
                      size="small"
                      @mouseenter="showTooltip = field.code"
                      @mouseleave="showTooltip = null"
                  >
                    mdi-information-outline
                  </v-icon>
                  <div v-show="showTooltip === field.code" class="custom-tooltip">
                    Изменение доступно только для одного объекта
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="fields-sticky-button">
          <v-btn
              color="primary"
              @click="$emit('set-tab', 'values')"
              :disabled="!hasSelectedFields"
              class="next-button"
              block
          >
            Далее
            <v-icon right>mdi-chevron-right</v-icon>
          </v-btn>
        </div>
      </div>

      <!-- Вкладка редактирования значений -->
      <div v-if="activeTab === 'values'">
        <div class="back-button-container">
          <v-btn icon variant="text" @click="$emit('set-tab', 'fields')" class="back-button">
            <v-icon>mdi-chevron-left</v-icon>
          </v-btn>
          <h3 class="values-title">Обработка значений</h3>
        </div>

        <slot name="form-fields"></slot>
      </div>
    </div>

    <div class="sidebar-footer">
      <v-btn variant="outlined" @click="$emit('reset')" class="reset-button">
        <v-icon left>mdi-refresh</v-icon>
        Сбросить
      </v-btn>

      <v-btn
          v-if="actionType === 'edit' && canPerformEdit"
          color="primary"
          @click="handleSave"
          :disabled="!canSave || isSaving || saveButtonDisabled"
          :loading="isSaving"
          class="save-button"
      >
        <v-icon left>mdi-content-save</v-icon>
        Сохранить
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, ref, watch, provide } from 'vue';
import { canEditStatus } from '@/Domains/Stock/Utils/canEditStatus';
import { usePermissions } from '@/composables/Permissions/usePermissions';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  activeTab: {
    type: String,
    default: 'action',
  },
  itemsCount: {
    type: Number,
    default: 0,
  },
  actionType: {
    type: String,
    default: '',
  },
  selectedStatuses: {
    type: Array,
    default: () => [],
  },
  selectedItems: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['close', 'set-tab', 'reset', 'save', 'action-selected']);

const { can } = usePermissions();
const currentTab = inject('currentTab');

const showTooltip = ref(null);
const saveButtonDisabled = ref(false);
const massEditStore = inject('massEditStore');
const canSave = inject('canSave');
const isSaving = inject('isSaving');

// Добавляем методы для загрузки данных
const loadUsersOnClick = async () => {
  if (massEditStore.userOptions.length === 0) {
    await massEditStore.loadUsers();
  }
};

const loadKeysCountOnClick = async () => {
  if (massEditStore.keysCountOptions.length === 0) {
    await massEditStore.loadKeysCount();
  }
};

const loadRegistrationStatusOnClick = async () => {
  if (massEditStore.registrationStatusOptions.length === 0) {
    await massEditStore.loadRegistrationStatuses();
  }
};

// Валидация и фильтрация
const numericRules = [
  (value) => {
    if (!value) return true;
    const onlyDigits = /^[0-9]+$/.test(value);
    if (!onlyDigits) return 'Допускаются только цифры';
    if (value.length > 1 && value.startsWith('0')) {
      return 'Некорректный формат данных';
    }
    return true;
  }
];

const ownersCountRules = [...numericRules];

const mileageRules = [
  ...numericRules,
  (value) => {
    if (value && parseInt(value, 10) >= 1000000) {
      return 'Введен пробег больше 1 млн. км, проверьте значение';
    }
    return true;
  }
];

const filterNumericInput = (e) => {
  const char = String.fromCharCode(e.keyCode || e.charCode);
  if (!/^[0-9]$/.test(char)) {
    e.preventDefault();
  }
};

// Фильтрация пользователей (здесь можно добавить логику поиска)
const filteredUsers = computed(() => massEditStore.userOptions);

// Provide для дочерних компонентов
provide('massEditStore', massEditStore);
provide('numericRules', numericRules);
provide('ownersCountRules', ownersCountRules);
provide('mileageRules', mileageRules);
provide('filterNumericInput', filterNumericInput);
provide('getFilteredUsers', filteredUsers);
provide('loadUsersOnClick', loadUsersOnClick);
provide('loadKeysCountOnClick', loadKeysCountOnClick);
provide('loadRegistrationStatusOnClick', loadRegistrationStatusOnClick);

const isRevaluationFeatureEnabled = computed(() => {
  return window.SERVICE_ENVS?.FEATURES?.MASS_REVALUATION === true;
});

const canPerformRevaluation = computed(() => {
  if (!currentTab.value) return false;
  const permission = `stock:${currentTab.value}:mass_processing:revaluation:run`;
  return isRevaluationFeatureEnabled.value && can(permission);
});

const canPerformEdit = computed(() => {
  if (!currentTab.value) return false;
  const permission = `stock:${currentTab.value}:mass_processing:stock_edit:edit`;
  return can(permission);
});

const selectedAction = computed({
  get: () => props.actionType,
  set: value => {
    emit('action-selected', value);
  }
});

const hasSelectedFields = computed(() => massEditStore.selectedFieldCodes.length > 0);

const wrappedFields = computed(() => {
  const newFields = massEditStore.fields.map(e => ({...e}));
  const firstStatusItem = newFields.find(item => item.code === 'status');
  if (props.selectedStatuses.length > 0 && firstStatusItem?.massChange) {
    firstStatusItem.massChange = canEditStatus(props.selectedStatuses);
  }
  return newFields;
});

function handleActionChange(action) {
  emit('action-selected', action);
}

function handleNextFromAction() {
  if (props.actionType === 'edit' && canPerformEdit.value) {
    emit('set-tab', 'fields');
  }
}

function handleSave() {
  if (saveButtonDisabled.value) return;

  if (props.actionType === 'revaluation' && !canPerformRevaluation.value) return;
  if (props.actionType === 'edit' && !canPerformEdit.value) return;

  saveButtonDisabled.value = true;
  emit('save');
  saveButtonDisabled.value = false;
}

watch(
    () => props.isOpen,
    isOpen => {
      if (isOpen) {
        saveButtonDisabled.value = false;
        if (props.actionType === 'revaluation' && !canPerformRevaluation.value) {
          emit('action-selected', '');
        }
        if (props.actionType === 'edit' && !canPerformEdit.value) {
          emit('action-selected', '');
          emit('set-tab', 'action');
        }
      }
    }
);

watch(
    () => props.itemsCount,
    newCount => {
      if (newCount > 1) {
        massEditStore.selectedFieldCodes = massEditStore.selectedFieldCodes.filter(code => {
          const field = massEditStore.fields.find(f => f.code === code);
          return field && field.massChange;
        });
      }
    },
    { immediate: true }
);

watch(currentTab, (newTab, oldTab) => {
  if (!oldTab || newTab === oldTab) return;

  const action = props.actionType;

  if (action === 'revaluation' && !canPerformRevaluation.value) {
    emit('action-selected', '');
  }
  if (action === 'edit' && !canPerformEdit.value) {
    emit('action-selected', '');
    emit('set-tab', 'action');
  }
})
</script>

<style lang="sass" scoped>
@import "../styles/massEditSidebar"

.disabled-option
  opacity: 0.6
  cursor: not-allowed
</style>