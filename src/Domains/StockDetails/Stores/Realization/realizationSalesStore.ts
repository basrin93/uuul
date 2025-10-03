import { defineStore } from 'pinia';
import { ref, computed, onMounted } from 'vue';
import RealizationSalesService from '@/Domains/StockDetails/API/Realization/RealizationSalesService';
import SourcesService from '@/Domains/StockDetails/API/Sources/SourcesService';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';
import UsersService from '@/services/Stock/api/Shared/UsersService';
import SaleInitiatorsService from '@/Domains/StockDetails/API/Realization/SaleInitiatorsService';
import ClientManagersService from '@/Domains/StockDetails/API/Realization/ClientManagersService';
import { usePropertyDetailStore } from '@/Domains/StockDetails/Stores/PropertyDetailStore';
import { getMainEmail, getMainPhone } from '@/Domains/StockDetails/Utils/ClientDataUtils';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import type {
  GeneralForm,
  MoneyForm,
  LeaseForm,
  SaleData,
  Source,
  User,
} from '@/Domains/StockDetails/Types/SalesTypes';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';

export const useSalesStore = defineStore('sales', () => {
  const isSaleLoading = ref(false);
  const isSaleCreating = ref(false);
  const isSaleUpdating = ref(false);
  const isSourcesLoading = ref(false);
  const saleError = ref<string | null>(null);

  const saleData = ref<SaleData | null>(null);
  const currentSaleUid = ref<string | null>(null);

  const sources = ref<Source[]>([]);
  const saleInitiators = ref<User[]>([]);
  const clientManagers = ref<User[]>([]);
  const groupManagers = ref<User[]>([]);

  const moneyForm = ref<MoneyForm>({
    initiator: null,
    contractNumber: '',
  });

  const leaseForm = ref<LeaseForm>({
    initiator: null,
    clientManager: null,
    groupManager: null,
    projectNumber: '',
    leaseContract: '',
  });

  const generalForm = ref<GeneralForm>({
    realizationDate: '',
    realizationPrice: '',
    source: '',
    sourceComment: '',
    buyerPhone: '',
    buyerEmail: '',
    buyer: '',
    buyerInn: '',
  });

  async function loadSaleInitiators() {
    try {
      const response = await SaleInitiatorsService.fetchSaleInitiators();

      saleInitiators.value = response.items.map(user => ({
        id: user.uid,
        name: user.employee_display,
        employee_display: user.employee_display,
      }));

    } catch (error) {
      saleError.value = 'Ошибка загрузки списка инициаторов';
    }
  }

  async function loadClientManagers() {
    try {
      const response = await ClientManagersService.fetchClientManagers();

      clientManagers.value = response.items.map(user => ({
        id: user.uid,
        name: user.employee_display,
        employee_display: user.employee_display,
        groupLeader: user.group_leader ? {
          uid: user.group_leader.uid,
          employee_display: user.group_leader.employee_display
        } : null,
      }));
    } catch (error) {
      saleError.value = 'Ошибка загрузки списка клиентских менеджеров';
    }
  }

  async function loadGroupManagers() {
    try {
      const users = await UsersService.fetchUsers();

      groupManagers.value = users.map(user => ({
        id: user.uid,
        name: user.employee_display,
        employee_display: user.employee_display,
      }));
    } catch (error) {
      saleError.value = 'Ошибка загрузки списка руководителей групп';
    }
  }

  const hasSaleData = computed(() => !!saleData.value?.uid);

  const isLoading = computed(
      () => isSaleLoading.value || isSaleCreating.value || isSaleUpdating.value
  );

  const sourcesForSelect = computed(() =>
      sources.value.map(item => ({
        text: item.name,
        value: item.value,
      }))
  );

  const saleInitiatorsForSelect = computed(() =>
      saleInitiators.value.map(user => ({
        text: user.employee_display,
        value: user.id,
      }))
  );

  const clientManagersForSelect = computed(() =>
      clientManagers.value.map(user => ({
        text: user.employee_display,
        value: user.id,
      }))
  );

  const groupManagersForSelect = computed(() =>
      groupManagers.value.map(user => ({
        text: user.employee_display,
        value: user.id,
      }))
  );

  const loadLatestSaleData = async (seizedPropertyUid: string): Promise<void> => {
    if (!seizedPropertyUid) return;

    try {
      isSaleLoading.value = true;
      saleError.value = null;

      const response = await RealizationSalesService.getLatestSale(seizedPropertyUid);
      saleData.value = response;
    } catch (error) {
      const statusCodes = [error.status, error.response?.status, error.code, error.statusCode];
      if (statusCodes.includes(204) || error.message?.includes('204')) {
        saleData.value = null;
        saleError.value = null;
        return;
      }

      saleError.value = 'Ошибка загрузки данных сделки';
      saleData.value = null;
    } finally {
      isSaleLoading.value = false;
    }
  };

  const createMoneySale = async (seizedPropertyUid: string): Promise<void> => {
    try {
      isSaleCreating.value = true;
      saleError.value = null;

      const clientSearchStore = useClientSearchStore();

      const hasSelectedClient = clientSearchStore.currentClient?.uid;
      const hasManualClient = generalForm.value.buyer && generalForm.value.buyerInn;

      if (!hasSelectedClient && !hasManualClient) {
        throw new Error(
            'Покупатель не выбран. Выберите покупателя из списка или заполните данные вручную.'
        );
      }

      let clientData;
      if (hasSelectedClient) {
        if (!clientSearchStore.currentClient?.uid || !clientSearchStore.currentClient?.clientType) {
          throw new Error('Данные выбранного клиента неполные');
        }
        clientData = {
          uid: clientSearchStore.currentClient.uid,
          client_type: clientSearchStore.currentClient.clientType,
        };
      } else {
        throw new Error(
            'Создание нового клиента пока не реализовано. Выберите существующего клиента.'
        );
      }

      const salePayload = {
        client: clientData,
        type: 'MoneyRealization' as const,
        realization_date: formatDate(generalForm.value.realizationDate),
        realization_cost: parseFloat(generalForm.value.realizationPrice),
        agreement: moneyForm.value.contractNumber,
        source: generalForm.value.source,
        source_comment: generalForm.value.sourceComment,
        initiator: moneyForm.value.initiator
            ? {
              uid: moneyForm.value.initiator,
            }
            : null,
      };

      const response = await RealizationSalesService.createSale(seizedPropertyUid, salePayload);

      currentSaleUid.value = response.uid;
      await loadLatestSaleData(seizedPropertyUid);
    } catch (error) {
      saleError.value = error instanceof Error ? error.message : 'Ошибка создания сделки';
      throw error;
    } finally {
      isSaleCreating.value = false;
    }
  };

  const createLeaseSale = async (seizedPropertyUid: string): Promise<void> => {
    try {
      isSaleCreating.value = true;
      saleError.value = null;

      const clientSearchStore = useClientSearchStore();

      const hasSelectedClient = clientSearchStore.currentClient?.uid;
      const hasManualClient = generalForm.value.buyer && generalForm.value.buyerInn;

      if (!hasSelectedClient && !hasManualClient) {
        throw new Error(
            'Покупатель не выбран. Выберите покупателя из списка или заполните данные вручную.'
        );
      }

      let clientData;
      if (hasSelectedClient) {
        if (!clientSearchStore.currentClient?.uid || !clientSearchStore.currentClient?.clientType) {
          throw new Error('Данные выбранного клиента неполные');
        }
        clientData = {
          uid: clientSearchStore.currentClient.uid,
          client_type: clientSearchStore.currentClient.clientType,
        };
      } else {
        throw new Error(
            'Создание нового клиента пока не реализовано. Выберите существующего клиента.'
        );
      }

      const salePayload = {
        client: clientData,
        type: 'LeasingTransfer' as const,
        realization_date: formatDate(generalForm.value.realizationDate),
        realization_cost: parseFloat(generalForm.value.realizationPrice),
        agreement: leaseForm.value.leaseContract,
        source: generalForm.value.source,
        source_comment: generalForm.value.sourceComment,
        initiator: leaseForm.value.initiator
            ? {
              uid: leaseForm.value.initiator,
            }
            : undefined,
        manager: leaseForm.value.clientManager
            ? {
              uid: leaseForm.value.clientManager,
            }
            : undefined,
        group_leader: leaseForm.value.groupManager
            ? {
              uid: leaseForm.value.groupManager,
            }
            : undefined,
        project_number: leaseForm.value.projectNumber,
      };

      const response = await RealizationSalesService.createSale(seizedPropertyUid, salePayload);

      currentSaleUid.value = response.uid;

      await loadLatestSaleData(seizedPropertyUid);
    } catch (error) {
      saleError.value = error instanceof Error ? error.message : 'Ошибка создания сделки';
      throw error;
    } finally {
      isSaleCreating.value = false;
    }
  };

  const updateSaleData = async (seizedPropertyUid: string): Promise<void> => {
    try {
      isSaleUpdating.value = true;
      saleError.value = null;

      if (!saleData.value || !saleData.value.uid) {
        throw new Error('Данные сделки отсутствуют или некорректны');
      }

      const clientSearchStore = useClientSearchStore();
      const hasSelectedClient =
        clientSearchStore.currentClient && clientSearchStore.currentClient?.uid;

      let clientData;
      if (hasSelectedClient) {
        if (!clientSearchStore.currentClient?.uid || !clientSearchStore.currentClient?.clientType) {
          throw new Error('Данные выбранного клиента неполные');
        }
        clientData = {
          uid: clientSearchStore.currentClient.uid,
          client_type: clientSearchStore.currentClient.clientType,
        };
      } else {
        clientData = saleData.value?.client;
      }

      const updatePayload = {
        client: clientData,
        realization_date: formatDate(generalForm.value.realizationDate),
        realization_cost: parseFloat(generalForm.value.realizationPrice),
        source: generalForm.value.source as any,
        source_comment: generalForm.value.sourceComment,
      };

      if (saleData.value?.type.code === 'moneyrealization') {
        Object.assign(updatePayload, {
          agreement: moneyForm.value.contractNumber,
          initiator: moneyForm.value.initiator
              ? {
                uid: moneyForm.value.initiator,
              }
              : null,
        });
      } else {
        Object.assign(updatePayload, {
          agreement: leaseForm.value.leaseContract,
          initiator: leaseForm.value.initiator
              ? {
                uid: leaseForm.value.initiator,
              }
              : null,
          manager: leaseForm.value.clientManager
              ? {
                uid: leaseForm.value.clientManager,
              }
            : undefined,
          group_leader: leaseForm.value.groupManager
            ? {
                uid: leaseForm.value.groupManager,
              }
            : undefined,
          project_number: leaseForm.value.projectNumber,
        });
      }

      await RealizationSalesService.updateSale(
          seizedPropertyUid,
          saleData.value?.uid,
          updatePayload
      );
    } catch (error) {
      saleError.value = 'Ошибка обновления сделки';
      throw error;
    } finally {
      isSaleUpdating.value = false;
    }
  };

  const loadSources = async (forceReload: boolean = false): Promise<Source[]> => {
    if (!forceReload && sources.value.length > 0) {
      return sources.value;
    }

    if (isSourcesLoading.value) {
      return sources.value;
    }

    try {
      isSourcesLoading.value = true;
      const response = await SourcesService.getSources();
      sources.value = response;
      return response;
    } catch (error) {
      saleError.value = 'Ошибка загрузки источников';
      throw error;
    } finally {
      isSourcesLoading.value = false;
    }
  };

  const resetForms = (): void => {
    moneyForm.value = {
      initiator: null,
      contractNumber: '',
    };

    leaseForm.value = {
      initiator: null,
      clientManager: null,
      groupManager: null,
      projectNumber: '',
      leaseContract: '',
    };

    generalForm.value = {
      realizationDate: '',
      realizationPrice: '',
      source: '',
      sourceComment: '',
      buyer: '',
      buyerInn: '',
      buyerPhone: '',
      buyerEmail: '',
    };
  };

  const fillFormsFromSaleData = (): void => {
    if (!saleData.value) {
      return;
    }

    const buyerPhone = getMainPhone(saleData.value.client?.phones || []);
    const buyerEmail = getMainEmail(saleData.value.client?.emails || []);

    generalForm.value = {
      realizationDate:
        saleData.value.realization_date && typeof saleData.value.realization_date === 'string'
          ? saleData.value.realization_date.split('T')[0]
          : '',
      realizationPrice:
        saleData.value.realization_cost !== undefined && saleData.value.realization_cost !== null
          ? saleData.value.realization_cost.toString()
          : '',
      source: saleData.value.source?.value || '',
      sourceComment: (saleData.value.source && saleData.value.source_comment) || '',
      buyer:
        (saleData.value.client && saleData.value.client.full_name) || '',
      buyerInn: (saleData.value.client && saleData.value.client.inn) || '',
      buyerPhone: buyerPhone,
      buyerEmail: buyerEmail,
    };

    if (saleData.value.type.code === 'moneyrealization') {
      moneyForm.value = {
        initiator: (saleData.value.initiator && saleData.value.initiator.uid) || null,
        contractNumber: saleData.value.agreement || '',
      };
    } else if (saleData.value.type.code === 'leasingtransfer') {
      leaseForm.value = {
        initiator: (saleData.value.initiator && saleData.value.initiator.uid) || null,
        clientManager: (saleData.value.manager && saleData.value.manager.uid) || null,
        groupManager: (saleData.value.group_leader && saleData.value.group_leader.uid) || null,
        projectNumber: saleData.value.project_number || '',
        leaseContract:
          saleData.value.agreement || '',
      };
    }
  };

  const clearError = (): void => {
    saleError.value = null;
  };

  const saveMoneySale = async (seizedPropertyUid: string): Promise<void> => {
    await createMoneySale(seizedPropertyUid);
  };

  const saveLeaseSale = async (seizedPropertyUid: string): Promise<void> => {
    await createLeaseSale(seizedPropertyUid);
  };

  const confirmMoneySale = async (seizedPropertyUid: string): Promise<void> => {
    await updateSaleData(seizedPropertyUid);
    await loadLatestSaleData(seizedPropertyUid);
  };

  const confirmLeaseSale = async (seizedPropertyUid: string): Promise<void> => {
    await updateSaleData(seizedPropertyUid);
    await loadLatestSaleData(seizedPropertyUid);
  };

  const actualPrice = computed(() => {
    const propertyDetailStore = usePropertyDetailStore();
    const detail = propertyDetailStore.currentPropertyDetail;
    return detail?.price || 0;
  });

  const calculateDelta = (realizationPrice: string | number, actualCost: number) => {
    const realPrice =
        typeof realizationPrice === 'string'
            ? parseFloat(realizationPrice) || 0
            : realizationPrice || 0;

    if (actualCost && !realPrice) {
      return { rub: '0', percent: '0.00' };
    }

    if (!actualCost || actualCost <= 0) {
      return {
        rub: 'Актуальная стоимость не указана',
        percent: '',
      };
    }

    const deltaRub = realPrice - actualCost;
    const percentValue = (deltaRub / realPrice) * 100;
    let deltaPercent = percentValue.toFixed(2);

    if (deltaPercent === '-0.00') {
      deltaPercent = '0.00';
    }

    return {
      rub: deltaRub.toString(),
      percent: deltaPercent,
    };
  };

  const currentDelta = computed(() => {
    const realizationPrice = generalForm.value.realizationPrice;
    const result = calculateDelta(realizationPrice, actualPrice.value);

    if (result.rub === 'Актуальная стоимость не указана') {
      return {
        rub: 'Актуальная стоимость не указана',
        percent: '',
      };
    }

    const rubNumber = parseFloat(result.rub);
    if (isNaN(rubNumber)) {
      return {
        rub: 'Ошибка расчета',
        percent: '',
      };
    }

    return {
      rub: rubNumber.toLocaleString('ru-RU') + ' ₽',
      percent: result.percent ? formatPercentWithSpaces(result.percent) : '',
    };
  });

  const displayDelta = computed(() => {
    if (!saleData.value) {
      return { rub: 'Нет данных', percent: '' };
    }

    const realizationPrice = saleData.value.realization_cost || 0;
    const actual = actualPrice.value;

    const result = calculateDelta(realizationPrice, actual);

    if (result.rub === 'Актуальная стоимость не указана') {
      return {
        rub: 'Актуальная стоимость не указана',
        percent: '',
      };
    }

    const rubNumber = parseFloat(result.rub);
    if (isNaN(rubNumber)) {
      return {
        rub: 'Ошибка расчета',
        percent: '',
      };
    }

    return {
      rub: rubNumber.toLocaleString('ru-RU') + ' ₽',
      percent: result.percent ? formatPercentWithSpaces(result.percent) + '%' : '',
    };
  });

  const moneyDelta = computed(() => currentDelta.value);
  const leaseDelta = computed(() => currentDelta.value);

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    const isoString = date.toISOString();
    return isoString;
  }

  function formatPriceWithSpaces(value: number): string {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  function formatPercentWithSpaces(value: string): string {
    if (!value) return '';
    
    const isNegative = value.startsWith('-');
    const absoluteValue = isNegative ? value.substring(1) : value;
    
    const parts = absoluteValue.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];
    
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
    
    let result = decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
    
    return isNegative ? `-${result}` : result;
  }

  const codeMap = {
    leasingtransfer: 'Передан в лизинг',
    moneyrealization: 'Реализован в деньги',
  };

  onMounted(async () => {
    const propertyDetailStore = usePropertyDetailStore();
    const propertyUid = CommonUtils.getPropertyUid(null);
    if (propertyUid && !propertyDetailStore.currentPropertyDetail) {
      await propertyDetailStore.fetchPropertyDetail(propertyUid);
    }
  });

  return {
    isSaleLoading,
    isSaleCreating,
    isSaleUpdating,
    isSourcesLoading,
    saleError,

    saleData,
    sources,
    currentSaleUid,
    saleInitiators,
    clientManagers,
    groupManagers,
    moneyForm,
    leaseForm,
    generalForm,

    hasSaleData,
    isLoading,
    sourcesForSelect,
    saleInitiatorsForSelect,
    clientManagersForSelect,
    groupManagersForSelect,
    actualPrice,
    moneyDelta,
    leaseDelta,
    currentDelta,
    displayDelta,

    loadLatestSaleData,
    createMoneySale,
    createLeaseSale,
    updateSaleData,
    loadSources,
    resetForms,
    fillFormsFromSaleData,
    clearError,
    loadSaleInitiators,
    loadClientManagers,
    loadGroupManagers,

    saveMoneySale,
    saveLeaseSale,
    confirmMoneySale,
    confirmLeaseSale,
  };
});