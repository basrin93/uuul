import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';
interface Source {
  value: string; 
  name: string; 
}

class SourcesService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL
    });
  }

  async getSources(): Promise<Source[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<Source[]>(
        'orii/api/v1/sources',
        { method: 'GET' }
      );

      return response || [];
    } catch (error) {
      console.error('Ошибка получения источников:', error);
      throw error;
    }
  }
}

export default new SourcesService();
