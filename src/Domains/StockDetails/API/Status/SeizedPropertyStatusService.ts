import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';
import { SeizedPropertyStatus } from '../../Enums/SeizedPropertyStatus';
import { StatusGroup } from '@/stores/Shared/statusGroup';

interface Status {
  code: SeizedPropertyStatus;
  name: string;
}

interface AvailableStatus {
  code: string;
  name: string;
  standard: boolean;
  warning?: string | null;
  action?: {
    code: string;
  } | null;
}

class SeizedPropertyStatusService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async getAvailableStatuses(
    currentStatus: Status,
    group: StatusGroup = StatusGroup.Active
  ): Promise<AvailableStatus[]> {
    try {
      console.log(
        `Запрос доступных статусов: status_group=${group}, current_status=${currentStatus.code}`
      );

      return await this.authenticatedRequest.makeRequest('v1/seized-property-items/statuses', {
        method: 'GET',
        params: {
          status_group: group,
          current_status: currentStatus.code,
        },
      });
    } catch (error) {
      console.error('Ошибка получения статусов:', error);
      return [];
    }
  }

  async updateStatus(uid: string, status: SeizedPropertyStatus): Promise<void> {
    try {
      console.log(`Обновление статуса: uid=${uid}, новый статус=${status}`);

      const response = await this.authenticatedRequest.makeRequest(
        `v1/seized-property-items/${uid}/status`,
        {
          method: 'PATCH',
          body: { status },
          ignoreResponseBody: true,
        }
      );

      if (response === null) {
        console.log('Статус успешно обновлен');
      }
    } catch (error) {
      console.error('Ошибка обновления статуса:', error);
      throw error;
    }
  }
}

export default new SeizedPropertyStatusService();
