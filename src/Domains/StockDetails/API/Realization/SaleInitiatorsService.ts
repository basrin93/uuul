import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface Location {
  city: string;
  timezone: string;
}

interface SaleInitiator {
  uid: string;
  location: Location;
  employeeDisplay: string;
  isActive: boolean;
  role: string;
  lastUpdated: string;
}

interface SaleInitiatorsResponse {
  items: SaleInitiator[];
}

interface AuthenticatedRequest {
  makeRequest<T>(endpoint: string, options?: { method: string; body?: any }): Promise<T | null>;
}

class SaleInitiatorsService {
  private authenticatedRequest: AuthenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchSaleInitiators(): Promise<SaleInitiatorsResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<SaleInitiatorsResponse>(
        'v1/users/sale-initiators',
        { method: 'GET' }
      );

      if (!response) {
        throw new Error('Пустой ответ от сервера');
      }

      return response;
    } catch (error) {
      console.error('Ошибка в сервисе получения инициаторов продажи:', error);
      throw error;
    }
  }
}

export default new SaleInitiatorsService();
