import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';
import type { ClassifiedAd } from '@/types';
import ValidatorsService from '@/Domains/StockDetails/Utils/ValidatorsService';

export interface ClassifiedItem {
  value: string;
  code: string;
  editable: boolean;
}

interface ClassifiedItemsResponse {
  classifieds: ClassifiedItem[];
}

interface SaveRequest {
  classifieds: SaveItem[];
}

interface SaveItem {
  code: string;
  link: string;
}

class AdvertisementService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async getClassifiedAds_old(
    dbClassifiedAds: ClassifiedAd[],
    uid: string
  ): Promise<ClassifiedAd[]> {
    const classifiedsList = await this.fetchClassifiedItems();

    const classifiedAds: ClassifiedAd[] = classifiedsList.map(_ => {
      const dbAd = dbClassifiedAds.find(ad => ad.classified.code === _.code);

      const item: ClassifiedAd = {
        uid: uid,
        classified: {
          code: dbAd ? dbAd.classified.code : _.code,
          value: dbAd ? dbAd.classified.value : _.value,
        },
        link: dbAd ? dbAd.link : '',
        status: {},
        editable: _.editable,
      };

      if (dbAd) {
        item.status = {
          code: dbAd.status?.code,
          value: dbAd.status?.value,
        };
      }

      return item;
    });

    return classifiedAds;
  }

  async getClassifiedAds(uid: string): Promise<ClassifiedAd[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClassifiedAd[]>(
        `v1/seized-property-items/${uid}/classified-ads`,
        {
          method: 'GET',
        }
      );

      if (!response) {
        return [];
      }

      return response;
    } catch (error) {
      console.error('Ошибка при получении списка классифайдов:', error);
      throw error;
    }
  }

  async fetchClassifiedItems(): Promise<ClassifiedItem[]> {
    try {
      const response = await this.authenticatedRequest.makeRequest<ClassifiedItemsResponse>(
        `v1/seized-property/classified-ads`,
        {
          method: 'GET',
        }
      );

      if (!response || !response.classifieds) {
        return [];
      }

      return response.classifieds;
    } catch (error) {
      console.error('Ошибка при получении списка классифайдов:', error);
      throw error;
    }
  }

  async save(items: ClassifiedAd[], uid: string): Promise<any> {
    try {
      let invalidUrls: string[] = [];

      let classifieds = items
        .filter(_ => {
          if (_.editable) {
            if (ValidatorsService.getIsUrlValid(_.link)) return true;
            invalidUrls.push(_.classified.value);
          }
          return false;
        })
        .map(_ => {
          return {
            code: _.classified.code,
            link: _.link,
          };
        });

      const response = await this.authenticatedRequest.makeRequest<any>(
        `v1/seized-property-items/${uid}/classified-ads`,
        {
          method: 'PATCH',
          body: { classifieds: classifieds },
        }
      );

      if (invalidUrls.length) {
        throw new Error(`Ссылки для ${invalidUrls.join(', ')} не валидны и не были сохранены.`);
      }

      return response;
    } catch (error) {
      console.error('Ошибка при сохранении классифайдов:', error);
      throw error;
    }
  }
}

export default new AdvertisementService();
