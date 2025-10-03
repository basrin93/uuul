import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';
import type {
  BrandRequest,
  Equipment,
  EquipmentBrand,
  EquipmentModel,
  EquipmentRequest,
  EquipmentType,
  ModelRequest,
  TypeRequest,
  UpdateEquipmentRequest,
} from '@/Domains/StockDetails/Types/equipments';

class EquipmentService {
  private mainRequest;
  private leaseObjectBaseURL = window.SERVICE_ENVS.LEASE_OBJECTS_CATALOG_URL;

  constructor() {
    this.mainRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async getTypes(params: TypeRequest = {}): Promise<EquipmentType[]> {
    try {
      const queryParams = new URLSearchParams();

      if (params.q) {
        queryParams.append('q', params.q);
      }

      if (params.parent !== undefined) {
        queryParams.append('parent', params.parent || 'null');
      }

      if (params.is_virtual !== undefined) {
        queryParams.append('is_virtual', params.is_virtual.toString());
      }

      const response = await fetch(
        `${this.leaseObjectBaseURL}/LeaseObject/equipment/type?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ошибка получения типов ТС:', error);
      throw error;
    }
  }

  async getBrands(params: BrandRequest): Promise<EquipmentBrand[]> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('type', params.type);
      if (params.subtype1) {
        queryParams.append('subtype1', params.subtype1);
      }
      if (params.subtype2) {
        queryParams.append('subtype2', params.subtype2);
      }

      const response = await fetch(
        `${this.leaseObjectBaseURL}/LeaseObject/equipment/brand?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ошибка получения марок ТС:', error);
      throw error;
    }
  }

  async getModels(params: ModelRequest): Promise<EquipmentModel[]> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('brand', params.brand);
      queryParams.append('type', params.type);
      if (params.subtype1) {
        queryParams.append('subtype1', params.subtype1);
      }
      if (params.subtype2) {
        queryParams.append('subtype2', params.subtype2);
      }

      const response = await fetch(
        `${this.leaseObjectBaseURL}/LeaseObject/equipment/model?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ошибка получения моделей ТС:', error);
      throw error;
    }
  }

  async getEquipment(params: EquipmentRequest): Promise<Equipment[]> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('model', params.model);
      queryParams.append('brand', params.brand);
      queryParams.append('type', params.type);
      if (params.subtype1) {
        queryParams.append('subtype1', params.subtype1);
      }
      if (params.subtype2) {
        queryParams.append('subtype2', params.subtype2);
      }

      const response = await fetch(
        `${this.leaseObjectBaseURL}/LeaseObject/equipment?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ошибка получения комплектаций ТС:', error);
      throw error;
    }
  }

  async updateEquipment(itemUid: string, equipmentUid: string): Promise<void> {
    try {
      const requestBody: UpdateEquipmentRequest = {
        equipment_uid: equipmentUid,
      };

      await this.mainRequest.makeRequest(`v1/seized-property-items/${itemUid}/equipment`, {
        method: 'PATCH',
        body: requestBody,
      });
    } catch (error) {
      console.error('Ошибка обновления комплектации:', error);
      throw error;
    }
  }
}

export default new EquipmentService();
