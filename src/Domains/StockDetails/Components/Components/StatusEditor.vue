<template>
  <div class="status-editor">
    <v-select
      :key="selectKey"
      v-model="selectedValue"
      :items="store.availableStatuses"
      variant="plain"
      density="compact"
      hide-details
      class="status-select"
      @change="handleStatusChange"
    >
      <template #selection="{ item }">
        <StatusBadge :label="item" v-if="showStatusBadge" />
        <span class="value-text" v-else>{{ item }}</span>
      </template>
      <template #item="{ item }">
        <div class="d-flex align-center">
          <v-icon v-if="selectedValue === item" color="primary" size="small" class="mr-2">
            mdi-check
          </v-icon>
          <StatusBadge :label="item" :use-dynamic-styles="true" />
        </div>
      </template>
    </v-select>

    <!-- Диалог подтверждения изменения статуса -->
    <v-dialog v-model="showConfirmDialog" max-width="400" @click:outside="cancelStatusChange">
      <v-card>
        <v-card-title class="text-h6"> Подтверждение изменения статуса </v-card-title>
        <v-card-text>
          Вы действительно хотите изменить статус на "{{ pendingStatus }}"?
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="cancelStatusChange"> Отмена </v-btn>
          <v-btn color="primary" variant="text" @click="confirmStatusChange"> Подтвердить </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Снэкбары для статуса -->
    <v-snackbar v-model="showSuccessSnackbar" color="success" timeout="3000">
      Статус успешно изменен на "{{ currentStatusValue }}"
    </v-snackbar>

    <v-snackbar v-model="showErrorSnackbar" color="error" timeout="5000">
      {{ errorMessage }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import StatusBadge from '@/Domains/Stock/Components/StatusBadge.vue';
import { SALE_TYPES } from '@/Domains/StockDetails/Constants/realizationSaleConstants';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import { useRealizationModal } from '@/Domains/StockDetails/Composables/Realization/useRealizationModal';
import { useFeatures } from '@/composables/useFeatures';
import notifier from '@/components/notifications/NotificationService';

const { openCreateSale, openEditSale } = useRealizationModal();
const { isEnabled } = useFeatures();
const isSaleTypeModalEnabled = isEnabled('SALE_TYPE_MODAL').value;

interface Props {
  value: string;
}

const props = defineProps<Props>();
const emit = defineEmits(['update:value']);

const store = useCharacteristicsStore();
const stockStore = useStockStore();
const salesStore = useSalesStore();

const currentStatusValue = ref(props.value);
const showConfirmDialog = ref(false);
const showSuccessSnackbar = ref(false);
const pendingStatus = ref('');
const showStatusBadge = ref(true);
const selectKey = ref(0);
const showErrorSnackbar = ref(false);
const errorMessage = ref('Произошла ошибка при изменении статуса');

const selectedValue = computed({
  get: () => currentStatusValue.value,
  set: newValue => {
    if (newValue !== currentStatusValue.value) {
      pendingStatus.value = newValue;
    }
  },
});

const showError = (message: string) => {
  errorMessage.value = message;
  showErrorSnackbar.value = true;
};

const refreshStockData = async () => {
  if (stockStore.isInitialized) {
    await stockStore.refreshWithCurrentState();
    await stockStore.fetchTabs();
  }
};

const isMoneyRealization = computed(
  () => salesStore.saleData?.type.code === SALE_TYPES.MONEY_REALIZATION
);
const isLeasingTransfer = computed(
  () => salesStore.saleData?.type.code === SALE_TYPES.LEASING_TRANSFER
);

const handleCreateSale = async (saleType: string, newStatusValue: string): Promise<boolean> => {
  try {
    const success = await openCreateSale(saleType);

    if (success) {
      await updateStatusAfterSale(newStatusValue);
      return true;
    } else {
      showError('Не удалось создать сделку');
      return false;
    }
  } catch (error) {
    console.error('Ошибка при создании сделки:', error);
    showError(`Ошибка при создании сделки: ${error.message}`);
    return false;
  }
};

const handleEditSale = async (newStatusValue: string): Promise<boolean> => {
  try {
    const success = await openEditSale();
    if (success) {
      await updateStatusAfterSale(newStatusValue);
      return true;
    } else {
      showError('Не удалось обновить сделку');
      return false;
    }
  } catch (error) {
    console.error('Ошибка при обновлении сделки:', error);
    showError(`Ошибка при обновлении сделки: ${error.message}`);
    return false;
  }
};

const updateStatusAfterSale = async (newStatusValue: string) => {
  try {
    await store.updateStatusCode(newStatusValue);
    currentStatusValue.value = newStatusValue;
    emit('update:value', newStatusValue);
    await refreshStockData();
    showSuccessSnackbar.value = true;
  } catch (error) {
    console.error('Ошибка при обновлении статуса:', error);
    showError(`Ошибка при обновлении статуса: ${error.message}`);
    throw error;
  }
};

const handleStatusChange = async (newValue: string) => {
  if (!newValue || newValue === currentStatusValue.value) return;
  const selectedStatus = store.getStatusByName(newValue);
  const actionCode = selectedStatus?.action?.code;

  const saleActions = {
    leasing: {
      type: SALE_TYPES.LEASING_TRANSFER,
      shouldCreate: () =>
        (salesStore.hasSaleData && isMoneyRealization.value) || !salesStore.hasSaleData,
      shouldEdit: () => salesStore.hasSaleData && isLeasingTransfer.value,
    },
    sale: {
      type: SALE_TYPES.MONEY_REALIZATION,
      shouldCreate: () =>
        (salesStore.hasSaleData && isLeasingTransfer.value) || !salesStore.hasSaleData,
      shouldEdit: () => salesStore.hasSaleData && isMoneyRealization.value,
    },
  };

  const action =
    actionCode && actionCode in saleActions
      ? saleActions[actionCode as keyof typeof saleActions]
      : undefined;

  if (action) {
    if (!isSaleTypeModalEnabled) {
      pendingStatus.value = newValue;
      showConfirmDialog.value = true;
      return;
    }

    let success = false;

    if (action.shouldCreate()) {
      success = await handleCreateSale(action.type, newValue);
    } else if (action.shouldEdit()) {
      success = await handleEditSale(newValue);
    }

    if (!success) {
      cancelStatusChange();
    }
  } else {
    pendingStatus.value = newValue;
    showConfirmDialog.value = true;
  }
};

const cancelStatusChange = () => {
  showConfirmDialog.value = false;
  currentStatusValue.value = props.value;
  selectKey.value++;
};

const confirmStatusChange = async () => {
  try {
    await store.updateStatusCode(pendingStatus.value);
    currentStatusValue.value = pendingStatus.value;
    emit('update:value', pendingStatus.value);
    await refreshStockData();
    showConfirmDialog.value = false;
    showSuccessSnackbar.value = true;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Произошла ошибка при изменении статуса';
    showError(message);
    currentStatusValue.value = props.value;
    selectKey.value++;
  }
};

watch(
  () => props.value,
  newValue => {
    currentStatusValue.value = newValue;
  },
  { deep: true }
);
</script>

<style lang="sass" scoped>
.status-select
  :deep(.v-field)
    padding: 0
    border: none
    background: transparent
    box-shadow: none

  :deep(.v-field__input)
    padding: 0
    min-height: unset

  :deep(.v-field__append-inner)
    padding: 0
    margin-left: 8px

:deep(.v-select__selections)
  min-width: fit-content

:deep(.v-select.v-text-field input)
  display: none
</style>
