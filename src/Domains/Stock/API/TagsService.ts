import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface TagItem {
  value: string;
  name: string;
}

class TagsService {
  private authenticatedRequest;
  private readonly endpoint = 'v1/seized-property-items/tags';

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchAvailableTags(): Promise<TagItem[]> {
    console.group('🏷️ TagsService.fetchAvailableTags');

    try {
      const response = await this.authenticatedRequest.makeRequest<TagItem[]>(this.endpoint, {
        method: 'GET',
      });

      return response || [];
    } catch (error) {
      console.error('❌ Ошибка загрузки тэгов:', error);
      return []; // Возвращаем пустой массив вместо throw
    } finally {
      console.groupEnd();
    }
  }
}

export default new TagsService();
