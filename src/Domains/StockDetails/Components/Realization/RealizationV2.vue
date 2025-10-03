<template>
  <div class="realization-tab" v-if="canViewSales">
    <div v-if="isInitializing" class="pa-4 d-flex justify-center align-center">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </div>

    <template v-else>
      <div class="sale-actions mt-4 d-flex justify-end">
        <v-btn
          v-if="!salesStore.hasSaleData"
          color="primary"
          @click="openCreateSaleDialog"
          class="mr-2"
          :disabled="!canCreateSale"
        >
          <v-icon left>{{
            salesStore.hasSaleData || !canCreateSales || shouldShowStatusError ? 'mdi-lock' : 'mdi-plus'
          }}</v-icon>
          Данные по сделке
        </v-btn>

        <v-btn
            v-if="salesStore.hasSaleData"
            color="primary"
            variant="outlined"
            @click="handleOpenEditSale"
            :disabled="!canEditSales"
        >
          <v-icon left>{{ canEditSales ? 'mdi-pencil' : 'mdi-lock' }}</v-icon>
          Редактировать данные
        </v-btn>
      </div>

      <v-card class="mt-4">
        <v-card-title
          v-if="salesStore.hasSaleData && !salesStore.saleError"
          class="pa-4 subtitle-1 font-weight-bold d-flex align-center"
        >
          <span class="pr-4">Данные о сделке:</span>
          <v-chip
            :color="isMoneyRealization ? 'success' : 'info'"
            text-color="white"
            size="large"
          >
            {{ getSaleTypeDisplayName(salesStore.saleData?.type?.code) }}
          </v-chip>
        </v-card-title>

        <v-card-text v-if="salesStore.isSaleLoading">
          <v-progress-linear indeterminate color="primary" />
          <div class="text-center py-4">Загрузка данных о сделке...</div>
        </v-card-text>

        <v-card-text v-else-if="salesStore.saleError" class="pa-0">
          <RealizationErrorBanner :error-message="salesStore.saleError" />
        </v-card-text>

        <v-card-text v-else-if="shouldShowStatusError" class="text-center py-10">
          <v-icon size="64" class="mb-3">mdi-alert-circle-outline</v-icon>
          <div class="text-h6 grey--text">{{ statusErrorMessage }}</div>
        </v-card-text>

        <v-card-text v-else-if="!salesStore.hasSaleData && isValidStatusForSale" class="text-center py-10">
          <v-icon size="64" color="grey" class="mb-3">mdi-clipboard-text-outline</v-icon>
          <div class="text-h6 grey--text">Сделки отсутствуют</div>
        </v-card-text>
        
        <v-card-text v-else-if="salesStore.hasSaleData && !salesStore.saleError" class="pa-4">
          <RealizationInfoCards :data="formattedRealizationData" />
        </v-card-text>
      </v-card>
      
    </template>

    <v-dialog v-model="showSaleTypeDialog" max-width="400">
      <v-card>
        <v-card-title>Выберите тип сделки</v-card-title>
        <v-card-text>
          <v-radio-group v-model="selectedSaleType">
            <v-radio :value="saleTypes.MONEY_REALIZATION" label="Реализован в деньги" />
            <v-radio :value="saleTypes.LEASING_TRANSFER" label="Передан в лизинг" />
          </v-radio-group>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="showSaleTypeDialog = false">Отмена</v-btn>
          <v-btn color="primary" :disabled="!selectedSaleType" @click="proceedWithSaleCreation">
            Продолжить
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>

  <AccessRestrictedBanner
      v-else
      title="Доступ к данным реализации ограничен"
      message="У вас нет прав для просмотра данных о реализации. Обратитесь к руководителю для получения доступа."
  />
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, ref } from 'vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import {
  SALE_TYPES,
  SALE_TYPE_DISPLAY_NAMES,
} from '@/Domains/StockDetails/Constants/realizationSaleConstants';
import { useRealizationModal } from '@/Domains/StockDetails/Composables/Realization/useRealizationModal';
import RealizationErrorBanner from '@/Domains/StockDetails/Components/Realization/RealizationErrorBanner/RealizationErrorBanner.vue';
import RealizationInfoCards from '@/Domains/StockDetails/Components/Realization/RealizationInfoCards.vue';
import AccessRestrictedBanner from '@/components/ui/banners/AccessRestricted.vue';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { SeizedPropertyStatus, statusNameToCode } from '@/Domains/StockDetails/Enums/SeizedPropertyStatus';

const { openCreateSale, openEditSale } = useRealizationModal();

const salesStore = useSalesStore();
const { can } = usePermissions();

const { proxy } = getCurrentInstance();
const route = proxy.$route;

const store = useCharacteristicsStore();

const canViewSales = computed(() => can('card_sp:sales:view'));
const canEditSales = computed(() => can('card_sp:sales:edit'));
const canCreateSales = computed(() => can('card_sp:sales:create'));

const isValidStatusForSale = computed(() => {
  const statusItem = store.quickInfo?.find(item => item.label === 'Статус');
  const currentStateName = statusItem?.value;
  
  if (!currentStateName) {
    return false;
  }

  const currentStatusCode = statusNameToCode[currentStateName];
  
  if (!currentStatusCode) {
    return false;
  }

  const validStatuses = [
    SeizedPropertyStatus.Reserved,
    SeizedPropertyStatus.Leased, 
    SeizedPropertyStatus.Sold
  ];

  return validStatuses.includes(currentStatusCode as SeizedPropertyStatus);
});

const canCreateSale = computed(() => 
  canCreateSales.value && 
  !salesStore.hasSaleData && 
  isValidStatusForSale.value
);

const shouldShowStatusError = computed(() => 
  canCreateSales.value && 
  !salesStore.hasSaleData && 
  !isValidStatusForSale.value
);

const statusErrorMessage = computed(() => 
  'Сделка не может быть зарегистрирована на данном статусе изъятого имущества'
);

const showSaleTypeDialog = ref(false);
const selectedSaleType = ref('');

const isMoneyRealization = computed(
  () => salesStore.saleData?.type?.code === saleTypes.MONEY_REALIZATION
);
const isLeasingTransfer = computed(
  () => salesStore.saleData?.type?.code === saleTypes.LEASING_TRANSFER
);

const formattedRealizationData = computed(() => {
  const saleData = salesStore.saleData;
  if (!saleData) return {};

  // Формируем строку дельты
  let deltaString = salesStore.displayDelta.rub || '';
  if (deltaString && salesStore.displayDelta.percent && salesStore.displayDelta.percent.trim() !== '') {
    deltaString += ` (${salesStore.displayDelta.percent})`;
  }

  const findPrimaryContact = (contacts: any[], field: string) => {
    if (!contacts || contacts.length === 0) return undefined;

    const mainContact = contacts.find(contact => contact.is_main === true);
    if (mainContact) return mainContact[field];

    return contacts[0]?.[field];
  };

  const primaryPhone = findPrimaryContact(saleData.client?.phones, 'phone');
  const primaryEmail = findPrimaryContact(saleData.client?.emails, 'email');
  
  return {
    realizationDate: saleData.realization_date,
    realizationPrice: typeof saleData.realization_cost === 'string' 
      ? parseFloat(saleData.realization_cost) 
      : saleData.realization_cost,
    deltaString: deltaString,
    contractType: saleData.agreement || 'Не указан',
    buyerName: saleData.client?.full_name,
    buyerInn: saleData.client?.inn,
    buyerPhone: primaryPhone,
    buyerEmail: primaryEmail,
    source: saleData.source?.name,
    sourceComment: saleData.source_comment,
    initiator: saleData.initiator?.employee_display,
    manager: isLeasingTransfer.value ? saleData.manager?.employee_display : undefined,
    groupLeader: isLeasingTransfer.value ? saleData.group_leader?.employee_display : undefined,
    projectNumber: isLeasingTransfer.value ? saleData.project_number : undefined
  };
});

const saleTypes = SALE_TYPES;
const isInitializing = ref(true);
const itemId = computed(() => (route.query.uid as string) || '');

const getSaleTypeDisplayName = (typeCode: string | undefined): string => {
  if (!typeCode) return '';
  return SALE_TYPE_DISPLAY_NAMES[typeCode as keyof typeof SALE_TYPE_DISPLAY_NAMES] || typeCode;
};

const getEmployeeDisplay = (employee: any): string => {
  if (!employee) return '';
  return employee.employeeDisplay || employee.employee_display || '';
};

const openCreateSaleDialog = () => {
  if (!canCreateSales.value) return;

  selectedSaleType.value = '';
  salesStore.resetForms();
  showSaleTypeDialog.value = true;
};

const handleOpenEditSale = async () => {
  if (!canEditSales.value) return;

  try {
    await openEditSale();
  } catch (error) {
    console.error('Ошибка при открытии редактирования сделки:', error);
  }
};

const proceedWithSaleCreation = async () => {
  if (!canCreateSales.value) return;

  showSaleTypeDialog.value = false;

  try {
    await openCreateSale(selectedSaleType.value);
  } catch (error) {
    console.error('Ошибка при создании сделки:', error);
  }
};

onMounted(async () => {
  if (!canViewSales.value) {
    isInitializing.value = false;
    return;
  }

  try {
    await Promise.all([
      salesStore.loadSaleInitiators(),
      salesStore.loadClientManagers(),
      salesStore.loadGroupManagers(),
      salesStore.loadSources(),
    ]);

    if (itemId.value) {
      await salesStore.loadLatestSaleData(itemId.value);
    }
  } catch (error) {
    console.error('Ошибка инициализации:', error);
  } finally {
    isInitializing.value = false;
  }
});
</script>

<style lang="sass" scoped>
@import 'styles/realization.sass'
</style>