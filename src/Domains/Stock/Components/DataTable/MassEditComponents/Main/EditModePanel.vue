<template>
  <div>
    <div v-if="selectedItemsCount > 0" class="selected-count-bar">
      <div class="selected-count">Выбрано: {{ selectedItemsCount }}</div>
      <v-btn
          color="primary"
          variant="tonal"
          class="action-button"
          density="comfortable"
          @click="toggleSidebar"
      >
        <v-icon left>mdi-pencil-outline</v-icon>
        Обработать
      </v-btn>
    </div>

    <MassEditSidebar
        :is-open="sidebarOpen"
        :active-tab="activeTab"
        :items-count="selectedItemsCount"
        :action-type="actionType"
        :selected-statuses="selectedStatuses"
        :selected-items="selectedItems"
        @close="closeSidebar"
        @set-tab="setActiveTab"
        @action-selected="handleActionSelected"
        @reset="resetForm"
        @save="saveChanges"
    >
      <template #form-fields>
        <MassEditFormFields :selected-statuses="selectedStatuses" />
      </template>
    </MassEditSidebar>

    <v-dialog v-model="showResultDialog" max-width="600">
      <v-card>
        <v-card-title class="pb-2">
          {{ actionType === 'revaluation' ? 'Результат переоценки' : 'Результат массовой обработки' }}
        </v-card-title>
        <v-card-text>
          <MassEditResultReport :result="editResult" />
        </v-card-text>
        <v-card-actions class="pt-0">
          <v-spacer></v-spacer>
          <v-btn color="primary" variant="tonal" @click="handleCloseResultDialog">Закрыть</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue';
import type { Item, SelectedItemStatus } from '@/types';


import { useMassEditStore } from '@/Domains/Stock/Stores/massEditStore';
import EditableFieldsService from '@/Domains/Stock/API/EditableFieldsService';
import ManualRevaluationService from '@/Domains/Stock/API/ManualRevaluationService';


import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import { useResultDialog } from '@/Domains/Stock/Composables/massedit/useResultDialog';
import MassEditResultReport from '@/Domains/Stock/Components/DataTable/MassEditComponents/MassEditResultReport.vue';
import MassEditSidebar from '@/Domains/Stock/Components/DataTable/MassEditComponents/MassEditSidebar.vue';
import MassEditFormFields from '@/Domains/Stock/Components/DataTable/MassEditComponents/MassEditFormFields.vue';
import { Classified } from '@/common/enums/classifiedEnum';
import { getStatusCodeByName } from '@/constants/statusMappings';


const props = defineProps<{
  allItems: Item[],
  selectedItemUids: Set<string>,
}>();

const emit = defineEmits(['save', 'cancel']);


const selectedItemsCount = computed(() => props.selectedItemUids.size);

const selectedItems = computed<Item[]>(() => {
  if (selectedItemsCount.value === 0) return [];
  return props.allItems.filter(item => props.selectedItemUids.has(item.uid));
});

const selectedStatuses = computed<SelectedItemStatus[]>(() => {
  return selectedItems.value.map(item => {
    const statusName = item.status?.name || null;
    return {
      uid: item.uid,
      status: statusName,
      statusCode: statusName ? getStatusCodeByName(statusName) : item.status?.code || null,
    };
  });
});


const sidebarOpen = ref(false);
const activeTab = ref('action');
const actionType = ref('');
const isSaving = ref(false);


const massEditStore = useMassEditStore();
const { showResultDialog, editResult, showSuccessResult, showErrorResult, closeResultDialog, resetResult } = useResultDialog();
const searchService = new SelectSearchService(['responsible_user']);
const searchValues = searchService.getSearchValues();


const numericRules = [
  (value: string | number | null | undefined) => (value === null || value === undefined || value === '') || /^[0-9]+$/.test(String(value)) || 'Допускаются только цифры',
  (value: string | number | null | undefined) => (value === null || value === undefined || value === '') || !(String(value).length > 1 && String(value).startsWith('0')) || 'Некорректный формат данных',
];
const mileageRules = [
  ...numericRules,
  (value: string | number | null | undefined) => (value === null || value === undefined || value === '') || parseInt(String(value), 10) < 1000000 || 'Введен пробег больше 1 млн. км, проверьте значение',
];
const ownersCountRules = [
  (v: string | number | null | undefined) => v === null || v === undefined || v === '' || (Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 99) || 'Введите целое число от 0 до 99',
];


const canSaveComputed = computed(() => {
  if (actionType.value === 'revaluation') return true;
  return massEditStore.selectedFieldCodes.some(code =>
      [Classified.Avito, Classified.Drom, Classified.Alfaleasing].includes(code as Classified) ||
      (massEditStore.formState[code] !== null && massEditStore.formState[code] !== undefined)
  );
});

const getFilteredUsers = computed(() => {
  const query = searchValues.responsible_user?.toLowerCase() || '';
  const users = massEditStore.userOptions || [];
  if (!query || !users.length) return users;
  return users.filter(user =>
      (user.name || '').toLowerCase().includes(query) ||
      (user.city ? user.city.toLowerCase().includes(query) : false)
  );
});

provide('searchService', searchService);
provide('searchValues', searchValues);
provide('massEditStore', massEditStore);
provide('selectedStatuses', selectedStatuses);
provide('numericRules', numericRules);
provide('mileageRules', mileageRules);
provide('ownersCountRules', ownersCountRules);
provide('getFilteredUsers', getFilteredUsers);
provide('canSave', canSaveComputed);
provide('isSaving', isSaving);
provide('loadUsersOnClick', loadUsersOnClick);
provide('loadKeysCountOnClick', loadKeysCountOnClick);
provide('filterNumericInput', filterNumericInput);


watch(selectedItems, async (newItems) => {
  if (newItems.length === 1) {
    massEditStore.prefillFormFromSingleItem(newItems[0]);
    if (massEditStore.userOptions.length === 0) await massEditStore.loadUsers();
    if (massEditStore.keysCountOptions.length === 0) await massEditStore.loadKeysCount();
  } else if (newItems.length > 1) {
    massEditStore.resetForm();
  }
  massEditStore.setSelectedItemsCount(newItems.length);
}, { immediate: true });

watch(sidebarOpen, async (isOpen) => {
  if (isOpen && massEditStore.fields.length === 0) await massEditStore.loadFields();
});

watch(activeTab, async (newTab) => {
  if (newTab === 'values' && massEditStore.selectedFieldCodes.includes('status')) {
    await massEditStore.loadStatusOptions(selectedStatuses.value);
  }
});

watch(() => searchValues.responsible_user, () => {}, { immediate: true });


function toggleSidebar() { sidebarOpen.value = !sidebarOpen.value; }
function setActiveTab(tab: string) { activeTab.value = tab; }
function handleActionSelected(action: string) { actionType.value = action; }

function closeSidebar() {
  sidebarOpen.value = false;
  resetForm();
}

function resetForm() {
  massEditStore.resetForm();
  activeTab.value = 'action';
  actionType.value = '';
  searchService.clearAllSearches();
}

function filterNumericInput(e: KeyboardEvent) {
  if (!/^[0-9]$/.test(e.key)) e.preventDefault();
}

function handleCloseResultDialog() {
  closeResultDialog(() => {
    resetForm();
    closeSidebar();
    emit('save');
  });
}

async function executeRevaluation() {
  try {
    isSaving.value = true;
    resetResult();
    const response = await ManualRevaluationService.executeRevaluation(selectedItems.value);
    showSuccessResult(response);
  } catch (error) {
    showErrorResult(selectedItemsCount.value, error, 'переоценке');
  } finally {
    isSaving.value = false;
  }
}

async function executeMassEdit() {
  const preparedItems = selectedItems.value.map(item => ({
    uid: item.uid,
    rows: massEditStore.selectedFieldCodes
        .map(fieldCode => {
          let value = massEditStore.formState[fieldCode];
          if (fieldCode === 'status') {
            value = typeof value === 'object' && value?.code ? value.code : value;
          } else if (fieldCode === 'responsible_user') {
            value = typeof value === 'object' && value?.uid ? value.uid : value;
          }
          return {
            code: fieldCode,
            change: String(value ?? ''),
          };
        })
        .filter(row =>
            row.change !== '' ||
            typeof massEditStore.formState[row.code] === 'boolean' ||
            [Classified.Avito, Classified.Drom, Classified.Alfaleasing].includes(row.code as Classified)
        ),
  }));

  try {
    isSaving.value = true;
    resetResult();
    const response = await EditableFieldsService.saveMassChanges(preparedItems);
    showSuccessResult(response);
  } catch (error) {
    showErrorResult(selectedItemsCount.value, error, 'сохранении');
  } finally {
    isSaving.value = false;
  }
}

async function saveChanges() {
  if (actionType.value === 'revaluation') await executeRevaluation();
  else if (actionType.value === 'edit') await executeMassEdit();
}

function loadUsersOnClick() {
  if (massEditStore.userOptions.length === 0) massEditStore.loadUsers();
}

function loadKeysCountOnClick() {
  if (massEditStore.keysCountOptions.length === 0) massEditStore.loadKeysCount();
}
</script>

<style lang="sass" scoped>
@import "../../styles/massEditSidebar"

.disabled-button
  opacity: 0.5
  cursor: not-allowed
</style>