import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface ClientType {
  value: string;
  displayName: string;
}

export interface ClientSearchByInnResponse {
  uuid_spk: string;
  client_type: string;
  full_name: string;
  shortName: string;
  short_name: string;
  organization_form: string;
  ogrn: string;
  inn: string;
  kpp: string;
  phones: Array<{        
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{        
    email: string;
    is_main: boolean;
  }>;
  registration_date: string;
  dadata_hid: string;
  source: string;
}

export interface ClientSearchResponse {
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

export interface CreateClientRequest {
  client_type: string;
  full_name: string;
  short_name?: string;
  organization_form?: string;
  registration_date?: string;
  ogrn?: string;
  inn?: string;
  kpp?: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

interface CreateClientResponse {
  uid: string;
  full_name: string;
  short_name: string;
  organization_form?: string;
  registration_date?: string;
  ogrn?: string;
  inn?: string;
  kpp?: string;
  created_at: string; 
  changed_at: string;
  client_type: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

export interface CreateIndividualClientRequest {
  full_name: string;
  short_name: string;
  birth_date?: string;
  inn?: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

interface CreateIndividualClientResponse {
  uid: string;
  full_name: string;
  short_name: string;
  birth_date: string;
  organization_form?: string;
  registration_date?: string;
  ogrn?: string;
  inn?: string;
  kpp?: string;
  created_at: string;
  changed_at: string;
  client_type: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

export interface CreateNonResidentClientRequest {
  full_name: string;
  short_name: string;
  inn?: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

interface CreateNonResidentClientResponse {
  uid: string;
  full_name: string;
  short_name: string;
  birth_date?: string;
  organization_form?: string;
  registration_date?: string;
  ogrn?: string;
  inn?: string;
  kpp?: string;
  created_at: string;
  changed_at: string;
  client_type: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

class ClientsService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async getClientTypes(): Promise<ClientType[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClientType[]>('clients/types', {
        method: 'GET',
      });

      return response || [];
    } catch (error) {
      console.error('Ошибка получения типов клиентов:', error);
      throw error;
    }
  }

  async getClientsGlobalSearchByINN(inn: string): Promise<ClientSearchByInnResponse | null> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClientSearchByInnResponse>(
        `clients/global-search-by-inn?Inn=${encodeURIComponent(inn)}`,
        { method: 'GET' }
      );

      return response || null;
    } catch (error) {
      console.error('Ошибка получения клиента по ИНН:', error);
      throw error;
    }
  }

  async searchClients(searchTerm: string): Promise<ClientSearchResponse[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClientSearchResponse[]>(
        `clients/search?SearchTerm=${encodeURIComponent(searchTerm)}`,
        { method: 'GET' }
      );

      return response || [];
    } catch (error) {
      console.error('Ошибка поиска клиентов:', error);
      throw error;
    }
  }

  async createClient(clientData: CreateClientRequest): Promise<CreateClientResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<CreateClientResponse>(
        'clients',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: clientData,
        }
      );

      if (!response) {
        throw new Error('Сервер вернул пустой ответ при создании клиента');
      }

      return response;
    } catch (error) {
      console.error('Ошибка создания клиента:', error);
      throw error;
    }
  }

  async createIndividualClient(
    clientData: CreateIndividualClientRequest
  ): Promise<CreateIndividualClientResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<CreateIndividualClientResponse>(
        'clients/individual',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: clientData,
        }
      );

      if (!response) {
        throw new Error('Сервер вернул пустой ответ при создании физического лица');
      }

      return response;
    } catch (error) {
      console.error('Ошибка создания физического лица:', error);
      throw error;
    }
  }

  async createNonResidentClient(
    clientData: CreateNonResidentClientRequest
  ): Promise<CreateNonResidentClientResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<CreateNonResidentClientResponse>(
        'clients/non-resident',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: clientData,
        }
      );

      if (!response) {
        throw new Error('Сервер вернул пустой ответ при создании нерезидента');
      }

      return response;
    } catch (error) {
      console.error('Ошибка создания нерезидента:', error);
      throw error;
    }
  }

  async checkClientDuplicates(params: {
    inn: string;
    seizedPropertyUid?: string;
  }): Promise<{ has_duplicates: boolean }> {
    try {
      const searchParams = new URLSearchParams({
        inn: params.inn,
        ...(params.seizedPropertyUid && { seizedPropertyUid: params.seizedPropertyUid }),
      });

      const response = await this.authenticatedRequest.makeRequest<{ has_duplicates: boolean }>(
        `clients/check-duplicates?${searchParams}`,
        { method: 'GET' }
      );

      return { has_duplicates: response?.has_duplicates ?? false };
    } catch (error) {
      console.error('Ошибка проверки дубликатов:', error);
      return { has_duplicates: false };
    }
  }
}

export default new ClientsService();
