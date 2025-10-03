import { ref } from 'vue';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';
import { CLIENT_TYPE_MAP } from '@/Domains/StockDetails/Constants/realizationSaleConstants';

interface Buyer {
  id: string;
  name: string;
  inn: string | null;
  phone?: string;
  email?: string;
  type?: string;
  clientType?: string;
}

interface ClientData {
  uid: string;
  fullName: string;
  shortName: string;
  inn: string;
  mainPhone: string;
  clientType: string;
  phones: Array<{      
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{       
    email: string;
    is_main: boolean;
  }>;
}

export function useBuyerSelection() {
  const salesStore = useSalesStore();
  const clientSearchStore = useClientSearchStore();

  // Состояния для работы с покупателями
  const searchedBuyerName = ref('');
  const selectedBuyerData = ref<Buyer | null>(null);
  const isFromSearch = ref(false);
  const showCreateClientDialog = ref(false);

  // Определение типа клиента на основе данных покупателя
  const determineClientType = (buyer: Buyer): string => {
    if (buyer.type && CLIENT_TYPE_MAP[buyer.type as keyof typeof CLIENT_TYPE_MAP]) {
      return CLIENT_TYPE_MAP[buyer.type as keyof typeof CLIENT_TYPE_MAP];
    }

    if (buyer.clientType) {
      return buyer.clientType;
    }

    if (!buyer.inn || buyer.inn.trim() === '') {
      return 'individual';
    }

    const innLength = buyer.inn.replace(/\D/g, '').length;
    if (innLength === 12) {
      return 'soleproprietor';
    } else if (innLength === 10) {
      return 'legalentity';
    }

    return 'individual';
  };

const onBuyerSelected = (buyer: Buyer): void => {
    selectedBuyerData.value = buyer;
    isFromSearch.value = true;

    // Заполняем форму данными покупателя
    salesStore.generalForm.buyer = buyer.name;

    // Обрабатываем ИНН
    if (buyer.inn && buyer.inn.trim() !== '') {
      salesStore.generalForm.buyerInn = buyer.inn;
    } else {
      salesStore.generalForm.buyerInn = '';
    }
    
    if (buyer.phone && typeof buyer.phone === 'string' && buyer.phone.trim() !== '') {
      salesStore.generalForm.buyerPhone = buyer.phone;
    } else {
      salesStore.generalForm.buyerPhone = '';
    }

    if (buyer.email && typeof buyer.email === 'string' && buyer.email.trim() !== '') {
      salesStore.generalForm.buyerEmail = buyer.email;
    } else {
      salesStore.generalForm.buyerEmail = '';
    }

    const determinedType = determineClientType(buyer);

    // Устанавливаем данные клиента в store
    const clientData: ClientData = {
      uid: buyer.id,
      fullName: buyer.name,
      shortName: buyer.name,
      inn: buyer.inn || '',
      mainPhone: buyer.phone || '',
      clientType: determinedType,
      phones: buyer.phone ? [{      
        phone: buyer.phone,
        is_main: true
      }] : [],
      emails: buyer.email ? [{     
        email: buyer.email,
        is_main: true
      }] : [],
    };

    clientSearchStore.currentClient = clientData;
  };
  // Очистка выбранного покупателя
  const onBuyerSearchClear = (): void => {
    selectedBuyerData.value = null;
    isFromSearch.value = false;

    // Очищаем поля формы
    salesStore.generalForm.buyerInn = '';
    salesStore.generalForm.buyer = '';
    salesStore.generalForm.buyerPhone = '';
    salesStore.generalForm.buyerEmail = '';

    // Очищаем данные в store
    clientSearchStore.clearCurrentClient();
    clientSearchStore.clearClients();
  };

  // Проверка валидности выбранного клиента
  const hasValidClient = (): boolean => {
    const hasSelectedClient = clientSearchStore.currentClient?.uid;
    const hasManualClient = salesStore.generalForm.buyer && salesStore.generalForm.buyerInn;
    return Boolean(hasSelectedClient || hasManualClient);
  };

  return {
    searchedBuyerName,
    selectedBuyerData,
    isFromSearch,
    showCreateClientDialog,

    onBuyerSelected,
    onBuyerSearchClear,
    determineClientType,
    hasValidClient,
  };
}
