import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface SaleData {
  client: {
    uid: string;
    client_type: string;
  };
  type: string;
  realization_date: string;
  realization_cost: number;
  agreement: string;
  source: string;
  source_comment: string;
  initiator?: { uid: string };
  manager?: { uid: string };
  group_leader?: { uid: string };
  project_number?: string;
}
interface SaleResponse {
  uid: string;
  client: {
    uid: string;
    full_name: string;
    inn: string;
    client_type: string;
    phones: Array<{
      phone: string;
      is_main: boolean;
    }>;
    emails: Array<{
      email: string;
      is_main: boolean;
    }>
  };
  type: {
    code: string;
    name: string;
    type: string;
  };
  realization_date: string;
  realization_cost: number;
  initiator?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  manager?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  group_leader?: {
    uid: string;
    employeeDisplay: string;
    isActive: boolean;
  };
  agreement: string;
  leasing_agreement?: {
    uid: string;
    number: string;
    isActual: boolean;
  };
  source: {
    name: string;
    value: string;
  };
  source_comment: string;
  project_number?: string;
  delta_rub: number;
  delta_proc: number;
}

class SalesService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async createSale(seizedPropertyUid: string, saleData: SaleData): Promise<SaleResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<SaleResponse>(
        `orii/api/v1/seized-property/${seizedPropertyUid}/sales`,
        {
          method: 'POST',
          body: saleData,
        }
      );

      if (!response) {
        throw new Error('Пустой ответ от сервера при создании сделки');
      }

      return response;
    } catch (error) {
      console.error('Ошибка создания сделки:', error);
      throw error;
    }
  }

  async getSale(seizedPropertyUid: string, saleUid: string): Promise<SaleResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<SaleResponse>(
        `orii/api/v1/seized-property/${seizedPropertyUid}/sales/${saleUid}`,
        { method: 'GET' }
      );

      if (!response) {
        throw new Error('Пустой ответ от сервера');
      }

      return response;
    } catch (error) {
      console.error('Ошибка получения сделки:', error);
      throw error;
    }
  }

  async updateSale(
    seizedPropertyUid: string,
    saleUid: string,
    saleData: Partial<SaleData>
  ): Promise<void> {
    try {
      await this.authenticatedRequest.makeRequest(
        `orii/api/v1/seized-property/${seizedPropertyUid}/sales/${saleUid}`,
        {
          method: 'PATCH',
          body: saleData,
        }
      );
    } catch (error) {
      console.error('Ошибка обновления сделки:', error);
      throw error;
    }
  }

  async getLatestSale(seizedPropertyUid: string): Promise<SaleResponse | null> {
    try {
      const response = await this.authenticatedRequest.makeRequest<SaleResponse>(
        `orii/api/v1/seized-property/${seizedPropertyUid}/sales/latest`,
        { method: 'GET' }
      );

      if (response === null || response === undefined) {
        return null;
      }

      return response;
    } catch (error) {
      console.error('Ошибка получения последней сделки:', error);
      throw error;
    }
  }
}

export default new SalesService();
