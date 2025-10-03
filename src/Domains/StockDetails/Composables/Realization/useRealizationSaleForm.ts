import { ref, computed } from 'vue';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import { SALE_TYPES } from '@/Domains/StockDetails/Constants/realizationSaleConstants';
import NotificationService from '@/components/notifications/NotificationService';

export function useSaleForm() {
  const salesStore = useSalesStore();

  // Состояния формы
  const showSaleTypeDialog = ref(false);
  const showFormDialog = ref(false);
  const selectedSaleType = ref('');
  const currentFormType = ref(SALE_TYPES.MONEY_REALIZATION);
  const isEditMode = ref(false);
  const formRef = ref(null);
  const formValid = ref(false);

  // Открытие диалога создания сделки
  const openCreateSaleDialog = () => {
    isEditMode.value = false;
    selectedSaleType.value = '';
    salesStore.resetForms();
    showSaleTypeDialog.value = true;
  };

  // Открытие диалога редактирования сделки
  const openEditSaleDialog = async (itemId: string) => {
    try {
      await salesStore.loadLatestSaleData(itemId);
      salesStore.fillFormsFromSaleData();
    } catch (error) {
      NotificationService.pushError(
        `Не удалось загрузить данные сделки: ${error.message}`,
        'Ошибка загрузки'
      );
      return;
    }

    isEditMode.value = true;

    // Определяем тип формы на основе данных сделки
    if (salesStore.saleData.type.code === SALE_TYPES.LEASING_TRANSFER) {
      currentFormType.value = SALE_TYPES.LEASING_TRANSFER;
    } else if (salesStore.saleData.type.code === SALE_TYPES.MONEY_REALIZATION) {
      currentFormType.value = SALE_TYPES.MONEY_REALIZATION;
    } else {
      currentFormType.value = SALE_TYPES.MONEY_REALIZATION;
    }

    showFormDialog.value = true;
  };

  // Продолжение создания сделки после выбора типа
  const proceedWithSaleCreation = () => {
    showSaleTypeDialog.value = false;
    currentFormType.value = selectedSaleType.value;
    showFormDialog.value = true;
  };

  // Закрытие формы
  const closeFormDialog = () => {
    showFormDialog.value = false;
    selectedSaleType.value = '';
    isEditMode.value = false;
  };

  // Сохранение сделки
  const saveSale = async (itemId: string, hasValidClient: boolean) => {
    if (!formValid.value) {
      return false;
    }

    if (!hasValidClient) {
      NotificationService.pushWarning(
        'Пожалуйста, выберите покупателя из списка или заполните данные вручную',
        'Внимание'
      );
      return false;
    }

    try {
      if (currentFormType.value === SALE_TYPES.MONEY_REALIZATION) {
        await salesStore.saveMoneySale(itemId);
      } else {
        await salesStore.saveLeaseSale(itemId);
      }
      closeFormDialog();
      return true;
    } catch (error) {
      console.error('Не удалось сохранить сделку', error)
      return false;
    }
  };

  // Подтверждение сделки
  const confirmSale = async (itemId: string) => {
    try {
      if (currentFormType.value === SALE_TYPES.MONEY_REALIZATION) {
        await salesStore.confirmMoneySale(itemId);
      } else {
        await salesStore.confirmLeaseSale(itemId);
      }
      closeFormDialog();
      return true;
    } catch (error) {
      console.error('Не удалось подтвердить сделку: ', error);
      return false;
    }
  };

  return {
    showSaleTypeDialog,
    showFormDialog,
    selectedSaleType,
    currentFormType,
    isEditMode,
    formRef,
    formValid,

    openCreateSaleDialog,
    openEditSaleDialog,
    proceedWithSaleCreation,
    closeFormDialog,
    saveSale,
    confirmSale,
  };
}
