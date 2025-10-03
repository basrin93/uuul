import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface User {
  role: string;
  is_active: boolean;
  employee_display: string;
  uid: string;
  login: string;
}

interface UsersResponse {
  items: User[];
}

interface ResponsibleRequest {
  seized_property_uid: string;
  user_uid: string;
}

interface UpdateResponsibleRequest {
  responsibles: ResponsibleRequest[];
}

class UsersService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchUsers(): Promise<User[]> {
    try {
      console.log('📞 Запрос списка пользователей ORII');

      const response = await this.authenticatedRequest.makeRequest<UsersResponse>(
          'v1/users/orii',
          { method: 'GET' }
      );

      console.log('✅ Получен список пользователей:', response?.items);

      if (!response?.items) {
        console.warn('⚠️ Список пользователей пуст');
      }

      return response?.items || [];
    } catch (error) {
      console.error('❌ Ошибка при получении пользователей:', error);
      throw error;
    }
  }

  async updateResponsible(responsibleData: ResponsibleRequest[]): Promise<void> {
    try {
      console.log('📝 Обновление ответственных:', responsibleData);

      const requestBody: UpdateResponsibleRequest = {
        responsibles: responsibleData,
      };

      await this.authenticatedRequest.makeRequest('v1/seized-property-items/responsible', {
        method: 'PATCH',
        body: requestBody,
      });

      console.log('✅ Ответственные успешно обновлены');
    } catch (error) {
      console.error('❌ Ошибка при обновлении ответственных:', error);
      throw error;
    }
  }
}

export default new UsersService();