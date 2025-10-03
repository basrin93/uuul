import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface ClientManager {
  uid: string;
  employee_display: string;
  is_active: boolean;
  role: string;
  login: string;
  group_leader?: {
    uid: string;
    employee_display: string;
  } | null;
}

interface ClientManagersResponse {
  users: ClientManager[];
}

interface AuthenticatedRequest {
  makeRequest<T>(endpoint: string, options?: { method: string; body?: any }): Promise<T | null>;
}

class ClientManagersService {
  private authenticatedRequest: AuthenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchClientManagers(): Promise<ClientManagersResponse> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClientManagersResponse>(
          'v1/users/client-managers',
          { method: 'GET' }
      );

      if (!response) {
        throw new Error('Пустой ответ от сервера');
      }

      return response;
    } catch (error) {
      console.error('Ошибка в сервисе получения клиентских менеджеров:', error);
      throw error;
    }
  }
}

export default new ClientManagersService();