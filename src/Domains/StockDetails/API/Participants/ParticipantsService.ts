import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface Participant {
  uid: string;
  name: string;
  inn?: string;
}

interface AddParticipantRequest {
  participant_uid: string;
  type: string;
}

class ParticipantsService {
  private authenticatedRequest;

  constructor() {
    this.authenticatedRequest = useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  async fetchParticipants(type: string): Promise<Participant[]> {
    const endpoint = `v1/seized-property-items/participants?type=${type}`;

    console.log('🔍 ParticipantsService: Запрос участников');
    console.log('📡 Endpoint:', endpoint);
    console.log('🏷️ Type parameter:', type);
    console.log('🌐 Base URL:', window.SERVICE_ENVS.API_URL);

    try {
      const response = await this.authenticatedRequest.makeRequest<Participant[]>(endpoint, {
        method: 'GET',
      });

      console.log('📥 Raw response:', response);
      console.log('📊 Response type:', typeof response);
      console.log('🔍 Response is array:', Array.isArray(response));

      if (!response) {
        console.warn('⚠️ Пустой ответ от сервера');
        return [];
      }

      if (Array.isArray(response)) {
        console.log('✅ Успешно получено участников:', response.length);
        console.log('🔍 Первый элемент:', response[0]);
        return response;
      }

      console.warn('⚠️ Неожиданный формат ответа');
      console.log('📋 Структура ответа:', Object.keys(response));
      return [];
    } catch (error) {
      console.error('❌ Ошибка в ParticipantsService.fetchParticipants:', error);
      console.error('🔍 Детали ошибки:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        type: type,
        endpoint: endpoint,
      });
      throw error;
    }
  }

  async addParticipant(
    leasingAgreementUid: string,
    participantUid: string,
    type: string
  ): Promise<void> {
    const requestBody: AddParticipantRequest = {
      participant_uid: participantUid,
      type: type,
    };

    const endpoint = `v1/leasing-agreements/${leasingAgreementUid}/participant`;

    console.log('➕ ParticipantsService: Добавление участника');
    console.log('📡 Endpoint:', endpoint);
    console.log('📋 Request body:', requestBody);

    try {
      const response = await this.authenticatedRequest.makeRequest(endpoint, {
        method: 'PATCH',
        body: requestBody,
      });

      console.log('✅ Участник успешно добавлен:', response);
    } catch (error) {
      console.error('❌ Ошибка в ParticipantsService.addParticipant:', error);
      console.error('🔍 Детали ошибки:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        leasingAgreementUid,
        participantUid,
        type,
      });
      throw error;
    }
  }
}

export default new ParticipantsService();
