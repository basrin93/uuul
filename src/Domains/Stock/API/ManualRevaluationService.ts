import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface RevaluationRequest {
  seized_property_items: string[];
}

interface RevaluationReportRow {
  code: string;
  message: string;
}

interface RevaluationReportItem {
  uid: string;
  vin: string;
  message: string;
  rows: RevaluationReportRow[];
}

interface RevaluationResponse {
  all: number;
  successed: number;
  failed: number;
  report: RevaluationReportItem[];
}

interface SelectedItem {
  uid: string;
  vin?: string;
}

class ManualRevaluationService {
  private authenticatedRequest;
  private readonly endpoint = 'v1/seized-property-items/manual-revaluation';

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async executeRevaluation(selectedItems: SelectedItem[]): Promise<RevaluationResponse> {
    if (!selectedItems.length) {
      throw new Error('Список объектов для переоценки не может быть пустым');
    }

    const propertyItemIds = selectedItems.map(item => item.uid);

    const requestBody: RevaluationRequest = {
      seized_property_items: propertyItemIds,
    };

    try {
      const response = await this.authenticatedRequest.makeRequest<RevaluationResponse>(
        this.endpoint,
        {
          method: 'PATCH',
          body: requestBody,
        }
      );

      return response || { all: 0, successed: 0, failed: 0, report: [] };
    } catch (error) {
      console.error('Ошибка при выполнении переоценки:', error);
      throw error;
    }
  }
}

export default new ManualRevaluationService();
