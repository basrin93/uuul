import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface Role {
    id: number;
    code: string;
    name: string;
}

interface Permission {
    id: number;
    code: string;
    action: string;
    description: string;
}

interface RolesResponse {
    items: Role[];
}

interface PermissionsResponse {
    items: Permission[];
}

class AdminService {
    private authenticatedRequest;

    constructor() {
        this.authenticatedRequest = useAuthenticatedRequest({
            baseURL: window.SERVICE_ENVS.API_URL
        });
    }

    async fetchRoles(): Promise<RolesResponse> {
        try {
            const response = await this.authenticatedRequest.makeRequest<RolesResponse>(
                'v1/admin/roles',
                {
                    method: 'GET'
                }
            );

            return response || { items: [] };
        } catch (error) {
            console.error("Ошибка в сервисе ролей:", error);
            throw error;
        }
    }

    async fetchPermissions(): Promise<PermissionsResponse> {
        try {
            const response = await this.authenticatedRequest.makeRequest<PermissionsResponse>(
                'v1/admin/permissions',
                {
                    method: 'GET'
                }
            );

            return response || { items: [] };
        } catch (error) {
            console.error("Ошибка в сервисе разрешений:", error);
            throw error;
        }
    }

    async fetchRolePermissions(roleId: number): Promise<PermissionsResponse> {
        try {
            const response = await this.authenticatedRequest.makeRequest<PermissionsResponse>(
                `v1/admin/roles/${roleId}/permissions`,
                {
                    method: 'GET'
                }
            );

            return response || { items: [] };
        } catch (error) {
            console.error("Ошибка в сервисе разрешений роли:", error);
            throw error;
        }
    }

    async fetchUserPermissions(userUid: string): Promise<PermissionsResponse> {
        try {
            const response = await this.authenticatedRequest.makeRequest<PermissionsResponse>(
                `v1/admin/users/${userUid}/permissions`,
                {
                    method: 'GET'
                }
            );

            return response || { items: [] };
        } catch (error) {
            console.error("Ошибка в сервисе разрешений пользователя:", error);
            throw error;
        }
    }

    async createAuthorizedUser(userData: { login: string; role: string }): Promise<void> {
        try {
            await this.authenticatedRequest.makeRequest(
                'v1/admin/authorized-users',
                {
                    method: 'POST',
                    body: userData
                }
            );
        } catch (error) {
            console.error("Ошибка создания авторизованного пользователя:", error);
            throw error;
        }
    }

    async updateAuthorizedUser(userData: { login: string; role: string }): Promise<void> {
        try {
            await this.authenticatedRequest.makeRequest(
                'v1/admin/authorized-users',
                {
                    method: 'PATCH',
                    body: userData
                }
            );
        } catch (error) {
            console.error("Ошибка обновления авторизованного пользователя:", error);
            throw error;
        }
    }

    async deleteAuthorizedUser(login: string): Promise<void> {
        try {
            await this.authenticatedRequest.makeRequest(
                `v1/admin/authorized-users?login=${encodeURIComponent(login)}`,
                {
                    method: 'DELETE'
                }
            );
        } catch (error) {
            console.error("Ошибка удаления авторизованного пользователя:", error);
            throw error;
        }
    }
}

export default new AdminService();