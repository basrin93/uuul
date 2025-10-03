import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

class ParkingService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchParkingRegions(): Promise<string[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<string[]>(
        'v1/seized-property-items/parking-regions',
        {
          method: 'GET',
        }
      );
      return response || [];
    } catch (error) {
      console.error('Ошибка при получении регионов парковок:', error);
      throw error;
    }
  }

  async fetchParkingAddresses(regions: string[] = []): Promise<string[]> {
    try {
      const queryParams = new URLSearchParams();

      if (regions.length > 0) {
        regions.forEach(region => {
          queryParams.append('regions', region);
        });
      }

      const queryString = queryParams.toString();
      const endpoint = `v1/seized-property-items/parking-addresses${queryString ? `?${queryString}` : ''}`;

      const response = await this.authenticatedRequest.makeRequest<string[]>(endpoint, {
        method: 'GET',
      });

      return response || [];
    } catch (error) {
      console.error('❌ Ошибка при получении адресов парковки:', error);
      throw error;
    }
  }
}

export default new ParkingService();
