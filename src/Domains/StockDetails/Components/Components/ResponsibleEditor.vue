<template>
  <div class="responsible-editor">
    <v-select
        v-if="canEditResponsible"
        v-model="responsibleValue"
        :items="filteredUsers"
        item-title="employee_display"
        return-object
        variant="plain"
        density="compact"
        hide-details
        class="responsible-select"
        @update:model-value="handleResponsibleChange"
    >
      <template #selection="{ item }">
        <div class="d-flex align-center" style="width: 100%">
          <span class="value-text text-truncate" style="flex: 1; min-width: 0">{{
              getResponsibleDisplayText(item)
            }}</span>
          <ResponsibleCell
              v-if="item?.is_blocked"
              :responsible-data="{ display: '', isBlocked: true }"
              class="icon-only"
          />
        </div>
      </template>
      <template #prepend-item>
        <SelectSearchField filter-name="responsible" />
      </template>
      <template #item="{ item }">
        <div
            class="d-flex align-center"
            style="width: 100%"
            :class="{ 'disabled-item': item?.is_blocked }"
        >
          <v-icon
              v-if="isCurrentResponsible(item)"
              color="primary"
              size="small"
              class="mr-2 flex-shrink-0"
          >
            mdi-check
          </v-icon>
          <span
              class="ml-2 text-truncate"
              :class="{ 'ml-8': !isCurrentResponsible(item), 'disabled-text': item?.is_blocked }"
              style="flex: 1; min-width: 0"
          >
            {{ getResponsibleDisplayText(item) }}
          </span>
          <ResponsibleCell
              v-if="item?.is_blocked"
              :responsible-data="{ display: '', isBlocked: true }"
              class="icon-only"
          />
        </div>
      </template>
      <template #prepend-inner v-if="!responsibleValue">
        <div class="d-flex align-center" style="width: 100%">
          <span class="value-text text-truncate" style="flex: 1; min-width: 0">{{
              currentResponsibleDisplay
            }}</span>
          <ResponsibleCell
              v-if="isCurrentResponsibleBlocked"
              :responsible-data="{ display: '', isBlocked: true }"
              class="icon-only"
          />
        </div>
      </template>
    </v-select>

    <div v-else class="d-flex align-center" style="width: 100%">
      <span class="value-text" style="flex: 1; min-width: 0">{{ currentResponsibleDisplay }}</span>
      <ResponsibleCell
          v-if="isCurrentResponsibleBlocked"
          :responsible-data="{ display: '', isBlocked: true }"
          class="icon-only"
      />
    </div>

    <!-- Диалог подтверждения изменения ответственного -->
    <v-dialog
        v-model="showResponsibleDialog"
        max-width="400"
        @click:outside="cancelResponsibleChange"
    >
      <v-card>
        <v-card-title class="text-h6">
          Подтверждение изменения <br />
          ответственного
        </v-card-title>
        <v-card-text>
          Вы действительно хотите изменить ответственного на "{{
            getResponsibleDisplayText(pendingResponsible)
          }}"?
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="cancelResponsibleChange"> Отмена </v-btn>
          <v-btn color="primary" variant="text" @click="confirmResponsibleChange">
            Подтвердить
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Снэкбар -->
    <v-snackbar v-model="showResponsibleSuccessSnackbar" color="success" timeout="3000">
      Ответственный успешно изменен на "{{ getResponsibleDisplayText(responsibleValue) }}"
    </v-snackbar>

    <v-snackbar v-model="showErrorSnackbar" color="error" timeout="5000">
      {{ errorMessage }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, provide, ref, watch } from 'vue';
import ResponsibleCell from '@/components/ui/ResponsibleCell.vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';

interface User {
  uid: string;
  employee_display?: string | null;
  employeeDisplay?: string | null;
  first_name?: string;
  last_name?: string;
  is_blocked?: boolean;
  location?: {
    city: string | null;
    timezone: string | null;
  };
}

const store = useCharacteristicsStore();
const stockStore = useStockStore();
const { can } = usePermissions();

const canEditResponsible = computed(() => can('card_sp:title:field_responsible:edit'));

const responsibleValue = ref<User | null>(null);
const originalResponsible = ref<User | null>(null);
const showResponsibleDialog = ref(false);
const showResponsibleSuccessSnackbar = ref(false);
const pendingResponsible = ref<User | null>(null);
const showErrorSnackbar = ref(false);
const errorMessage = ref('Произошла ошибка при изменении ответственного');
const isLoading = ref(false);

const responsibleSearchService = new SelectSearchService(['responsible']);
const responsibleSearchValues = responsibleSearchService.getSearchValues();

provide('searchService', responsibleSearchService);
provide('searchValues', responsibleSearchValues);

const currentResponsibleDisplay = computed(() => {
  const responsibleInfo = store.quickInfo.find(item => item.label === 'Ответственный');
  return responsibleInfo?.value || 'Не указан';
});

const isCurrentResponsibleBlocked = computed(() => {
  return store.getCurrentResponsibleBlocked;
});

const getResponsibleDisplayText = (item: User | null): string => {
  if (!item) return 'Не указан';
  if (item.employee_display) return item.employee_display;
  if (item.employeeDisplay) return item.employeeDisplay;
  if (item.first_name && item.last_name) return `${item.last_name} ${item.first_name.charAt(0)}.`;
  return 'Не указан';
};

const findUserByDisplayName = (displayName: string): User | null => {
  if (!displayName || displayName === 'Не указан' || !store.users.length) return null;
  return store.users.find(user => getResponsibleDisplayText(user) === displayName) || null;
};

const isCurrentResponsible = (item: User): boolean => {
  return store.getCurrentResponsibleUid === item.uid;
};

const showError = (message: string) => {
  errorMessage.value = message;
  showErrorSnackbar.value = true;
};

const filteredUsers = computed(() => {
  const users = store.users || [];

  const usersForSearch = users.map(user => ({
    ...user,
    text: getResponsibleDisplayText(user),
    value: user.uid,
    disabled: user.is_blocked,
  }));

  const filtered = responsibleSearchService.filterItems(usersForSearch, 'responsible');
  return filtered.map(item => users.find(user => user.uid === item.value)).filter(Boolean);
});

const handleResponsibleChange = (newValue: User) => {
  if (!canEditResponsible.value || !newValue?.uid) return;
  if (originalResponsible.value?.uid === newValue.uid) return;

  pendingResponsible.value = newValue;
  showResponsibleDialog.value = true;
};

const cancelResponsibleChange = () => {
  showResponsibleDialog.value = false;
  responsibleValue.value = originalResponsible.value;
};

const confirmResponsibleChange = async () => {
  if (!canEditResponsible.value || !pendingResponsible.value) return;

  try {
    await store.updateResponsible(pendingResponsible.value);
    originalResponsible.value = pendingResponsible.value;

    showResponsibleDialog.value = false;
    showResponsibleSuccessSnackbar.value = true;
  } catch (error) {
    const message =
        error instanceof Error ? error.message : 'Произошла ошибка при изменении ответственного';
    showError(message);
    responsibleValue.value = originalResponsible.value;
  }
};

const initializeResponsible = async () => {
  isLoading.value = true;
  try {
    await store.loadUsers();
    const currentUser = findUserByDisplayName(currentResponsibleDisplay.value);
    responsibleValue.value = currentUser;
    originalResponsible.value = currentUser;
  } finally {
    isLoading.value = false;
  }
};

watch(currentResponsibleDisplay, newDisplayName => {
  const currentUser = findUserByDisplayName(newDisplayName);
  if (currentUser && (!responsibleValue.value || currentUser.uid !== responsibleValue.value.uid)) {
    responsibleValue.value = currentUser;
    originalResponsible.value = currentUser;
  } else if (!currentUser && newDisplayName === 'Не указан') {
    responsibleValue.value = null;
    originalResponsible.value = null;
  }
});

watch(
    () => store.users,
    () => {
      if (store.users.length > 0) {
        const currentUser = findUserByDisplayName(currentResponsibleDisplay.value);
        if (currentUser) {
          responsibleValue.value = currentUser;
          originalResponsible.value = currentUser;
        }
      }
    },
    { deep: true }
);

watch(responsibleValue, (newValue, oldValue) => {
  if (canEditResponsible.value && newValue && (!oldValue || newValue.uid !== oldValue.uid)) {
    handleResponsibleChange(newValue);
  }
});

onMounted(() => {
  initializeResponsible();
});
</script>

<style lang="sass" scoped>
.responsible-editor
  .responsible-select
    :deep(.v-field)
      padding: 0
      border: none
      background: transparent
      box-shadow: none

    :deep(.v-field__input)
      padding: 0
      min-height: unset

    :deep(.v-field__prepend-inner)
      padding: 0
      margin: 0
      align-items: center

    :deep(.v-field__append-inner)
      padding: 0
      margin-left: 8px

  .value-text
    font-size: 14px
    color: $alfa_friendly_background_hard
    font-weight: 500
    line-height: 1.4
    overflow: hidden
    text-overflow: ellipsis
    max-width: 150px

  .text-truncate
    white-space: nowrap
    overflow: hidden
    text-overflow: ellipsis
    max-width: 150px
    display: block

  .icon-only
    :deep(.responsible-text)
      display: none

.v-list
  width: 35vw
  height: 100%

:deep(.v-list-item--link:before)
  background: transparent!important
</style>