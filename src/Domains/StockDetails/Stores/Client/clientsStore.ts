import { defineStore } from 'pinia';
import { ref } from 'vue';
import ClientsService from '@/Domains/StockDetails/API/Client/ClientsService';
import type {
  ClientSearchResponse,
  ClientSearchByInnResponse,
  CreateIndividualClientRequest,
  CreateNonResidentClientRequest,
  CreateClientRequest,
} from '@/Domains/StockDetails/API/Client/ClientsService';
interface ClientData {
  uid: string;
  fullName: string;
  shortName: string;
  inn: string;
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

export const useClientSearchStore = defineStore('clients', () => {
  const isClientLoading = ref(false);
  const clientError = ref<string | null>(null);
  const clients = ref<ClientSearchResponse[]>([]);
  // Типизируем currentClient
  const currentClient = ref<ClientData | null>(null);

  const isInnSearchLoading = ref(false);
  const innSearchError = ref<string | null>(null);
  const foundClientByInn = ref<ClientSearchByInnResponse | null>(null);

  const isClientCreating = ref(false);
  const clientCreateError = ref<string | null>(null);

  // Новые состояния для физических лиц
  const isIndividualClientCreating = ref(false);
  const individualClientCreateError = ref<string | null>(null);

  // Новые состояния для нерезидентов
  const isNonResidentClientCreating = ref(false);
  const nonResidentClientCreateError = ref<string | null>(null);

  const isDuplicateChecking = ref(false);
  const duplicateCheckError = ref<string | null>(null);

  const searchedInnForAutofill = ref('');

  const findCurrentClient = (buyerId: string) => {
    const client = clients.value.find((c: ClientSearchResponse) => c.uid === buyerId);

    if (client) {
      currentClient.value = {
        ...client,
        clientType: client.clientType,
      };
    } else {
      currentClient.value = null;
    }

    return client;
  };

  const searchClient = async (searchTerm: string) => {
    try {
      isClientLoading.value = true;
      clientError.value = null;

      const response = await ClientsService.searchClients(searchTerm);
      clients.value = response;
    } catch (error) {
      clientError.value = 'Ошибка при поиске клиентов';
      clients.value = [];
    } finally {
      isClientLoading.value = false;
    }
  };

  const searchClientByInn = async (inn: string) => {
    try {
      isInnSearchLoading.value = true;
      innSearchError.value = null;
      foundClientByInn.value = null;

      const response = await ClientsService.getClientsGlobalSearchByINN(inn);

      if (response) {
        foundClientByInn.value = response;
      }

      return response;
    } catch (error) {
      innSearchError.value = 'Ошибка при поиске по ИНН';
      foundClientByInn.value = null;
      throw error;
    } finally {
      isInnSearchLoading.value = false;
    }
  };

  const checkClientDuplicates = async (inn: string) => {
    try {
      isDuplicateChecking.value = true;
      duplicateCheckError.value = null;

      const response = await ClientsService.checkClientDuplicates({ inn });
      return response;
    } catch (error: any) {
      duplicateCheckError.value = error.message || 'Ошибка при проверке дубликатов';
      console.error('Ошибка проверки дубликатов:', error);
      return { has_duplicates: false };
    } finally {
      isDuplicateChecking.value = false;
    }
  };

  const createIndividualClientInStore = async (clientData: any) => {
    try {
      isIndividualClientCreating.value = true;
      individualClientCreateError.value = null;

      const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const isoString = date.toISOString();
        return isoString;
      }

      // Формируем массив телефонов 
      const phones: Array<{ phone: string; is_main: boolean }> = [];

      // Сначала добавляем основной телефон
      if (clientData.mainPhone && clientData.mainPhone.trim()) {
        phones.push({
          phone: clientData.mainPhone.trim(),
          is_main: true,
        });
      }

      // Затем добавляем дополнительные телефоны
      if (clientData.additionalPhones && Array.isArray(clientData.additionalPhones)) {
        clientData.additionalPhones.forEach((phone: string) => {
          if (phone && phone.trim()) {
            phones.push({
              phone: phone.trim(),
              is_main: false,
            });
          }
        });
      }

      // Если переданы готовые телефоны в массиве phones
      if (clientData.phones && Array.isArray(clientData.phones)) {
        clientData.phones.forEach((phoneObj: any) => {
          if (typeof phoneObj === 'object' && phoneObj.phone && phoneObj.phone.trim()) {
            const exists = phones.some(p => p.phone === phoneObj.phone.trim());
            if (!exists) {
              phones.push({
                phone: phoneObj.phone.trim(),
                is_main: phoneObj.is_main || false,
              });
            }
          } else if (typeof phoneObj === 'string' && phoneObj.trim()) {
            const exists = phones.some(p => p.phone === phoneObj.trim());
            if (!exists) {
              phones.push({
                phone: phoneObj.trim(),
                is_main: false,
              });
            }
          }
        });
      }

      // Формируем массив email'ов
      const emails: Array<{ email: string; is_main: boolean }> = [];

      // Основной email
      if (clientData.mainEmail && clientData.mainEmail.trim()) {
        emails.push({
          email: clientData.mainEmail.trim(),
          is_main: true,
        });
      }

      // Дополнительные email'ы
      if (clientData.additionalEmails && Array.isArray(clientData.additionalEmails)) {
        clientData.additionalEmails.forEach((email: string) => {
          if (email && email.trim()) {
            emails.push({
              email: email.trim(),
              is_main: false,
            });
          }
        });
      }

      // Если переданы готовые emails в массиве
      if (clientData.emails && Array.isArray(clientData.emails)) {
        clientData.emails.forEach((emailObj: any) => {
          if (typeof emailObj === 'object' && emailObj.email && emailObj.email.trim()) {
            const exists = emails.some(e => e.email === emailObj.email.trim());
            if (!exists) {
              emails.push({
                email: emailObj.email.trim(),
                is_main: emailObj.is_main || false,
              });
            }
          } else if (typeof emailObj === 'string' && emailObj.trim()) {
            const exists = emails.some(e => e.email === emailObj.trim());
            if (!exists) {
              emails.push({
                email: emailObj.trim(),
                is_main: false,
              });
            }
          }
        });
      }

      // Формируем данные для API физического лица
      const apiData: CreateIndividualClientRequest = {
        full_name: clientData.fullName,
        short_name: clientData.shortName || clientData.fullName,
        birth_date: clientData.birthDate && clientData.birthDate.trim() !== '' ? formatDate(clientData.birthDate) : undefined,
        inn: clientData.inn || undefined,
        phones: phones, 
        emails: emails,
      };

      // Убираем undefined значения
      Object.keys(apiData).forEach((key: string) => {
        if ((apiData as any)[key] === undefined) {
          delete (apiData as any)[key];
        }
      });

      const response = await ClientsService.createIndividualClient(apiData);

      return response;
    } catch (error: any) {
      // Обрабатываем специфичные ошибки
      if (error.code === 'CLIENT_ALREADY_EXISTS') {
        individualClientCreateError.value = `Клиент уже существует: ${error.message}`;
      } else if (error.code === 'REQUIRES_CONFIRMATION') {
        individualClientCreateError.value = `Требуется подтверждение: ${error.message}`;
      } else if (error.code === 'VALIDATION_ERROR') {
        individualClientCreateError.value = `Ошибка валидации: ${error.message}`;
      } else {
        individualClientCreateError.value = error.message || 'Ошибка создания физического лица';
      }

      throw error;
    } finally {
      isIndividualClientCreating.value = false;
    }
  };

  const createNonResidentClientInStore = async (clientData: any) => {
    try {
      isNonResidentClientCreating.value = true;
      nonResidentClientCreateError.value = null;

      // Формируем массив телефонов ПРАВИЛЬНО (аналогично физическому лицу)
      const phones: Array<{ phone: string; is_main: boolean }> = [];

      // Сначала добавляем основной телефон
      if (clientData.mainPhone && clientData.mainPhone.trim()) {
        phones.push({
          phone: clientData.mainPhone.trim(),
          is_main: true,
        });
      }

      // Затем добавляем дополнительные телефоны
      if (clientData.additionalPhones && Array.isArray(clientData.additionalPhones)) {
        clientData.additionalPhones.forEach((phone: string) => {
          if (phone && phone.trim()) {
            phones.push({
              phone: phone.trim(),
              is_main: false,
            });
          }
        });
      }

      // Если переданы готовые телефоны в массиве phones
      if (clientData.phones && Array.isArray(clientData.phones)) {
        clientData.phones.forEach((phoneObj: any) => {
          if (typeof phoneObj === 'object' && phoneObj.phone && phoneObj.phone.trim()) {
            const exists = phones.some(p => p.phone === phoneObj.phone.trim());
            if (!exists) {
              phones.push({
                phone: phoneObj.phone.trim(),
                is_main: phoneObj.is_main || false,
              });
            }
          } else if (typeof phoneObj === 'string' && phoneObj.trim()) {
            const exists = phones.some(p => p.phone === phoneObj.trim());
            if (!exists) {
              phones.push({
                phone: phoneObj.trim(),
                is_main: false,
              });
            }
          }
        });
      }

      // Формируем массив email'ов
      const emails: Array<{ email: string; is_main: boolean }> = [];

      // Основной email
      if (clientData.mainEmail && clientData.mainEmail.trim()) {
        emails.push({
          email: clientData.mainEmail.trim(),
          is_main: true,
        });
      }

      // Дополнительные email'ы
      if (clientData.additionalEmails && Array.isArray(clientData.additionalEmails)) {
        clientData.additionalEmails.forEach((email: string) => {
          if (email && email.trim()) {
            emails.push({
              email: email.trim(),
              is_main: false,
            });
          }
        });
      }

      // Если переданы готовые emails в массиве
      if (clientData.emails && Array.isArray(clientData.emails)) {
        clientData.emails.forEach((emailObj: any) => {
          if (typeof emailObj === 'object' && emailObj.email && emailObj.email.trim()) {
            const exists = emails.some(e => e.email === emailObj.email.trim());
            if (!exists) {
              emails.push({
                email: emailObj.email.trim(),
                is_main: emailObj.is_main || false,
              });
            }
          } else if (typeof emailObj === 'string' && emailObj.trim()) {
            const exists = emails.some(e => e.email === emailObj.trim());
            if (!exists) {
              emails.push({
                email: emailObj.trim(),
                is_main: false,
              });
            }
          }
        });
      }

      // Формируем данные для API нерезидента (аналогично физическому лицу)
      const apiData: CreateNonResidentClientRequest = {
        full_name: clientData.fullName,
        short_name: clientData.shortName || clientData.fullName,
        inn: clientData.inn || undefined,
        phones: phones,
        emails: emails,
      };

      // Убираем undefined значения
      Object.keys(apiData).forEach((key: string) => {
        if ((apiData as any)[key] === undefined) {
          delete (apiData as any)[key];
        }
      });

      // Вызываем API для создания нерезидента
      const response = await ClientsService.createNonResidentClient(apiData);
      return response;
    } catch (error: any) {
      // Обрабатываем специфичные ошибки (аналогично физическому лицу)
      if (error.code === 'CLIENT_ALREADY_EXISTS') {
        nonResidentClientCreateError.value = `Нерезидент уже существует: ${error.message}`;
      } else if (error.code === 'REQUIRES_CONFIRMATION') {
        nonResidentClientCreateError.value = `Требуется подтверждение: ${error.message}`;
      } else if (error.code === 'VALIDATION_ERROR') {
        nonResidentClientCreateError.value = `Ошибка валидации: ${error.message}`;
      } else {
        nonResidentClientCreateError.value = error.message || 'Ошибка создания нерезидента';
      }

      throw error;
    } finally {
      isNonResidentClientCreating.value = false;
    }
  };

  const createNewClient = async (clientData: any) => {
    try {
      isClientCreating.value = true;
      clientCreateError.value = null;

      const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const isoString = date.toISOString();
        return isoString;
      }

      if (clientData.inn && (clientData.clientType === 'Soleproprietor' || clientData.clientType === 'Legalentity')) {
        console.log('🔍 Проверяем дубликаты для ИНН:', clientData.inn);
        
        const duplicateCheck = await checkClientDuplicates(clientData.inn);
        
        if (duplicateCheck.has_duplicates) {
          const error = new Error(`Клиент с ИНН "${clientData.inn}" уже существует в системе.`);
          error.code = 'CLIENT_ALREADY_EXISTS';
          throw error;
        }
      }

      const phones: Array<{ phone: string; is_main: boolean }> = [];

      if (clientData.mainPhone && clientData.mainPhone.trim()) {
        phones.push({
          phone: clientData.mainPhone.trim(),
          is_main: true
        })
      }

      if (clientData.additionalPhones && Array.isArray(clientData.additionalPhones)) {
        clientData.additionalPhones.forEach((phone: string) => {
          if (phone && phone.trim()) {
            phones.push({
              phone: phone.trim(),
              is_main: false
            })
          }
        })
      }

      const emails: Array<{ email: string; is_main: boolean}> = [];

      if (clientData.mainEmail && clientData.mainEmail.trim()) {
        emails.push({
          email: clientData.mainEmail.trim(),
          is_main: true
        })
      }

      if (clientData.additionalEmails && Array.isArray(clientData.additionalEmails)) {
        clientData.additionalEmails.forEach((email: string) => {
          if (email && email.trim()) {
            emails.push({
              email: email.trim(),
              is_main: false
            })
          }
        })
      }

      const apiData: CreateClientRequest = {
        client_type: clientData.clientType,
        full_name: clientData.fullName,
        short_name: clientData.shortName || clientData.fullName,
        organization_form: clientData.organizationForm || undefined,
        registration_date: clientData.birthDate && clientData.birthDate.trim() !== '' ? formatDate(clientData.birthDate) : undefined,
        ogrn: clientData.ogrn || undefined,
        inn: clientData.inn || undefined,
        kpp: clientData.kpp || undefined,
        phones: phones,
        emails: emails
      };

      Object.keys(apiData).forEach((key: string) => {
        if ((apiData as any)[key] === undefined) {
          delete (apiData as any)[key];
        }
      });
      const response = await ClientsService.createClient(apiData);

      return response;
    } catch (error: any) {
      clientCreateError.value = error.message || 'Ошибка создания клиента';
      throw error;
    } finally {
      isClientCreating.value = false;
    }
  };

  const clearClients = () => {
    clients.value = [];
    clientError.value = null;
  };

  const clearInnSearch = () => {
    foundClientByInn.value = null;
    innSearchError.value = null;
  };

  const clearCurrentClient = () => {
    currentClient.value = null;
  };

  const clearCreateError = () => {
    clientCreateError.value = null;
    individualClientCreateError.value = null;
    nonResidentClientCreateError.value = null;
  };

  const saveInnForAutofill = (query: string) => {

  const digits = query.replace(/\D/g, '');
    if (digits.length === 10 || digits.length === 12) {
      searchedInnForAutofill.value = digits;
    } else {
      searchedInnForAutofill.value = '';
    }
  };

  const clearSavedInn = () => {
    searchedInnForAutofill.value = '';
  };

  return {
    clients,
    isClientLoading,
    clientError,
    currentClient,
    isInnSearchLoading,
    innSearchError,
    foundClientByInn,
    isClientCreating,
    clientCreateError,
    isIndividualClientCreating,
    individualClientCreateError,
    searchedInnForAutofill,
    isNonResidentClientCreating,
    nonResidentClientCreateError,
    createIndividualClientInStore,
    createNonResidentClientInStore,
    searchClient,
    searchClientByInn,
    checkClientDuplicates, 
    createNewClient,
    clearClients,
    clearInnSearch,
    clearCurrentClient,
    clearCreateError,
    findCurrentClient,
    saveInnForAutofill,
    clearSavedInn,
  };
});
