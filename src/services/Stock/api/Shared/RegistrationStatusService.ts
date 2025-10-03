import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

export interface RegistrationStatusOption {
    value: string;
    name: string;
}

class RegistrationStatusService {
    private authenticatedRequest;

    constructor() {
        this.authenticatedRequest = useAuthenticatedRequest({
            baseURL: window.SERVICE_ENVS.API_URL
        });
    }

    async fetchRegistrationStatuses(): Promise<RegistrationStatusOption[]> {
        try {
            const response = await this.authenticatedRequest.makeRequest<RegistrationStatusOption[]>(
                'v1/seized-property-items/registration-status',
                {
                    method: 'GET',
                }
            );

            if (response && Array.isArray(response)) {
                return response;
            }

            console.warn('Неожиданный формат ответа от API регистрационных статусов');
            return [];
        } catch (error) {
            console.error('Ошибка загрузки статусов регистрации:', error);
            return [];
        }
    }
}

export default new RegistrationStatusService();