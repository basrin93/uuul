import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';
import { Header } from '@/types';

interface BackendColumn {
    code: string;
    name: string;
    position: number;
    sortable: boolean;
    value_path: string;
}

interface ColumnsResponse {
    items: BackendColumn[];
}

type StatusGroup = 'Active' | 'Approved_for_sale' | 'On_sale' | 'Sold' | 'Archive';

class ColumnsService {
    private authenticatedRequest;

    constructor() {
        this.authenticatedRequest = useAuthenticatedRequest({
            baseURL: window.SERVICE_ENVS.API_URL
        });
    }

    private mapBackendColumnsToHeaders(backendColumns: BackendColumn[]): Header[] {
        return backendColumns
            .sort((a, b) => a.position - b.position)
            .map(column => ({
                text: column.name,
                value: column.value_path,
                code: column.code,
                sortable: column.sortable,
                visible: true,
                align: 'start' as const,
            }));
    }
    async fetchColumns(statusGroup: StatusGroup = 'Active'): Promise<Header[]> {
        try {
            const response = await this.authenticatedRequest.makeRequest<ColumnsResponse>(
                `v1/seized-property-items/columns?status_group=${statusGroup}`,
                {
                    method: 'GET'
                }
            );

            console.log('📋 Колонки с бэкенда:', response);

            if (!response?.items) {
                console.warn('⚠️ Некорректная структура ответа колонок');
                return [];
            }

            const headers = this.mapBackendColumnsToHeaders(response.items);
            console.log('✅ Преобразованные колонки:', headers);

            return headers;
        } catch (error) {
            console.error("Ошибка получения колонок:", error);
            throw error;
        }
    }
}

export default new ColumnsService();