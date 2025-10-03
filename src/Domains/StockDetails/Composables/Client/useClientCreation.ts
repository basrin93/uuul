import { ref, computed } from 'vue';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';
import ClientsService from '@/Domains/StockDetails/API/Client/ClientsService';
import { formatter } from '@/utils/FormatterService';

export interface ClientFormData {
  fullName: string;
  shortName: string;
  organizationForm: string;
  birthDate: string;
  ogrn: string;
  inn: string;
  kpp: string;
  mainPhone: string;
  additionalPhones: string[];
  mainEmail: string;
  additionalEmails: string[];
}

export type BuyerType = 'individual' | 'sole_proprietor' | 'legal_entity' | 'non_resident';

export const useClientCreation = () => {
  const clientStore = useClientSearchStore();

  // Получение состояния загрузки в зависимости от типа клиента
  const getLoadingState = (buyerType: BuyerType) => {
    switch (buyerType) {
      case 'individual':
        return clientStore.isIndividualClientCreating;
      case 'non_resident':
        return clientStore.isNonResidentClientCreating;
      default:
        return clientStore.isClientCreating;
    }
  };

  // Получение ошибки создания в зависимости от типа клиента
  const getCreationError = (buyerType: BuyerType) => {
    switch (buyerType) {
      case 'individual':
        return clientStore.individualClientCreateError;
      case 'non_resident':
        return clientStore.nonResidentClientCreateError;
      default:
        return clientStore.clientCreateError;
    }
  };

  // Маппинг типа клиента для API
  const mapClientType = (type: BuyerType): string => {
    const typeMap = {
      individual: 'Individual',
      sole_proprietor: 'Soleproprietor',
      legal_entity: 'Legalentity',
      non_resident: 'Nonresident',
    };
    return typeMap[type] || 'Individual';
  };

  // Подготовка контактных данных
  const prepareContactData = (formData: ClientFormData) => {
    const allPhones = [formData.mainPhone, ...formData.additionalPhones].filter(
      phone => phone && phone.trim() !== ''
    );
    const allEmails = [formData.mainEmail, ...formData.additionalEmails].filter(
      email => email && email.trim() !== ''
    );

    return { allPhones, allEmails };
  };

  // Создание физического лица
  const createIndividualClient = async (
    formData: ClientFormData,
    contactData: any,
    foundData: any
  ) => {
    const individualClientData = {
      fullName: formData.fullName,
      shortName: formData.shortName || formData.fullName,
      birthDate: formData.birthDate || null,
      inn: formData.inn || foundData?.inn || null,
      phones: contactData.allPhones,
      emails: contactData.allEmails,
      mainPhone: contactData.allPhones[0] || '',
      additionalPhones: contactData.allPhones.slice(1),
      mainEmail: contactData.allEmails[0] || '',
      additionalEmails: contactData.allEmails.slice(1),
    };

    return await clientStore.createIndividualClientInStore(individualClientData);
  };

  // Создание нерезидента
  const createNonResidentClient = async (
    formData: ClientFormData,
    contactData: any,
    foundData: any
  ) => {
    const nonResidentClientData = {
      fullName: formData.fullName,
      shortName: formData.shortName || formData.fullName,
      birthDate: formData.birthDate || null,
      inn: formData.inn || foundData?.inn || null,
      mainPhone: contactData.allPhones[0] || '',     
      additionalPhones: contactData.allPhones.slice(1), 
      mainEmail: contactData.allEmails[0] || '',       
      additionalEmails: contactData.allEmails.slice(1), 
    };

    return await clientStore.createNonResidentClientInStore(nonResidentClientData);
  };

  // Создание клиента (ИП/юридическое лицо)
  const createRegularClient = async (
    buyerType: BuyerType,
    formData: ClientFormData,
    contactData: any,
    foundData: any
  ) => {
    const clientData = {
      clientType: mapClientType(buyerType),
      fullName: formData.fullName,
      shortName: formData.shortName || formData.fullName,
      organizationForm: formData.organizationForm || null,
      birthDate: buyerType === 'legal_entity' ? null : formData.birthDate || null,
      ogrn: formData.ogrn || null,
      inn: formData.inn || foundData?.inn || null,
      kpp: formData.kpp || null,
      mainPhone: contactData.allPhones[0] || '',
      additionalPhones: contactData.allPhones.slice(1),
      mainEmail: contactData.allEmails[0] || '',
      additionalEmails: contactData.allEmails.slice(1),
    };

    return await clientStore.createNewClient(clientData);
  };

  // Подготовка данных для родительского компонента
  const prepareClientForParent = (createdClient: any, buyerType: BuyerType, foundData: any) => {
    const mainPhone = createdClient.phones?.find((p: any) => p.is_main)?.phone || 
                   createdClient.phones?.[0]?.phone || '';

    const mainEmail = createdClient.emails?.find((e: any) => e.is_main)?.email || 
                   createdClient.emails?.[0]?.email || '';

    const clientDataForStore = {
      uid: createdClient.uid,
      fullName: createdClient.full_name,
      shortName: createdClient.short_name,
      inn: createdClient.inn || '',
      clientType: createdClient.client_type,
      mainPhone: mainPhone,
      client_type:
        buyerType === 'individual'
          ? 'individual'
          : buyerType === 'sole_proprietor'
            ? 'soleproprietor'
            : buyerType === 'legal_entity'
              ? 'legalentity'
              : buyerType === 'non_resident'
                ? 'nonresident'
                : 'soleproprietor',
      phones: createdClient.phones || [],
      emails: createdClient.emails || [],
    };

    clientStore.currentClient = clientDataForStore;
    return {
      uid: createdClient.uid,
      id: createdClient.uid,
      fullName: createdClient.full_name,
      shortName: createdClient.short_name,
      inn: createdClient.inn || '',
      mainPhone: mainPhone,
      phones: createdClient.phones || [],
      emails: createdClient.emails || [],
      clientType: createdClient.client_type,
      name: createdClient.full_name,
      phone: mainPhone,
      email: mainEmail,
      type: buyerType,
      source: foundData ? 'external' : 'manual',
    };
  };

  // Основная функция создания клиента
  const createClient = async (
    buyerType: BuyerType,
    formData: ClientFormData,
    foundData: any,
    emit: any,
    callbacks?: {
      onSuccess?: (message: string) => void;
      onError?: (message: string) => void;
      onWarning?: (message: string) => void;
    }
  ) => {
    try {
      // Подготовка контактных данных
      const contactData = prepareContactData(formData);

      // Создание клиента в зависимости от типа
      let createdClient;
      switch (buyerType) {
        case 'individual':
          createdClient = await createIndividualClient(formData, contactData, foundData);
          break;
        case 'non_resident':
          createdClient = await createNonResidentClient(formData, contactData, foundData);
          break;
        default:
          createdClient = await createRegularClient(buyerType, formData, contactData, foundData);
      }

      // Подготовка данных для родительского компонента
      const buyerForParent = prepareClientForParent(createdClient, buyerType, foundData);

      // Успешное завершение - показываем зеленое уведомление
      const clientTypeName = getClientTypeDisplayName(buyerType);

      if (callbacks?.onSuccess) {
        callbacks.onSuccess(`${clientTypeName} "${createdClient.full_name}" успешно создан`);
      }

      emit('buyer-created', buyerForParent);
      emit('input', false);
    } catch (error) {
      // Обработка всех ошибок через уведомления
      const clientTypeName = getClientTypeDisplayName(buyerType, true);

      if (error.code === 'CLIENT_ALREADY_EXISTS') {
        if (callbacks?.onWarning)
          callbacks.onWarning(error.message || 'Клиент с такими данными уже существует');
      } else if (error.code === 'REQUIRES_CONFIRMATION') {
        if (callbacks?.onWarning)
          callbacks.onWarning(error.message || 'Найден похожий клиент. Проверьте данные.');
      } else if (error.code === 'VALIDATION_ERROR') {
        if (callbacks?.onWarning)
          callbacks.onWarning(error.message || 'Проверьте правильность введенных данных');
      } else {
        if (callbacks?.onError)
          callbacks.onError(error.message || `Не удалось создать ${clientTypeName}`);
      }
    }
  };

  const getClientTypeDisplayName = (buyerType: BuyerType, isGenitive = false): string => {
    if (isGenitive) {
      const typeMap = {
        sole_proprietor: 'ИП',
        legal_entity: 'юридического лица',
        individual: 'физического лица',
        non_resident: 'нерезидента',
      };
      return typeMap[buyerType] || 'клиента';
    } else {
      const typeMap = {
        sole_proprietor: 'ИП',
        legal_entity: 'юридическое лицо',
        individual: 'физическое лицо',
        non_resident: 'нерезидент',
      };
      return typeMap[buyerType] || 'клиент';
    }
  };

  // Очистка состояния
  const clearState = () => {
    clientStore.clearCreateError();
  };

  // Computed для проверки состояния загрузки
  const isCreating = computed(() => (buyerType: BuyerType) => getLoadingState(buyerType));
  const creationError = computed(() => (buyerType: BuyerType) => getCreationError(buyerType));

  return {
    createClient,
    clearState,

    isCreating,
    creationError,

    mapClientType,
    getClientTypeDisplayName,
  };
};
