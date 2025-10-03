import { defineStore } from 'pinia';
import { ref } from 'vue';
import AdminService from '@/services/Stock/api/Shared/Admin/AdminService';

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

interface LoadingFlags {
    roles: boolean;
    permissions: boolean;
    rolePermissions: boolean;
    userPermissions: boolean;
    userActions: boolean;
}

export const useAdminStore = defineStore('admin', () => {
    const roles = ref<Role[]>([]);
    const permissions = ref<Permission[]>([]);
    const rolePermissions = ref<Record<number, Permission[]>>({});
    const userPermissions = ref<Record<string, Permission[]>>({});

    const isLoading = ref<LoadingFlags>({
        roles: false,
        permissions: false,
        rolePermissions: false,
        userPermissions: false,
        userActions: false
    });

    const error = ref<string | null>(null);

    async function fetchRoles(): Promise<boolean> {
        if (isLoading.value.roles || roles.value.length > 0) {
            return true;
        }

        try {
            isLoading.value.roles = true;
            error.value = null;

            const response = await AdminService.fetchRoles();
            roles.value = response.items;
            return true;
        } catch (err) {
            error.value = 'Ошибка загрузки ролей';
            console.error('Ошибка загрузки ролей:', err);
            return false;
        } finally {
            isLoading.value.roles = false;
        }
    }

    async function fetchPermissions(): Promise<boolean> {
        if (isLoading.value.permissions || permissions.value.length > 0) {
            return true;
        }

        try {
            isLoading.value.permissions = true;
            error.value = null;

            const response = await AdminService.fetchPermissions();
            permissions.value = response.items;
            return true;
        } catch (err) {
            error.value = 'Ошибка загрузки разрешений';
            console.error('Ошибка загрузки разрешений:', err);
            return false;
        } finally {
            isLoading.value.permissions = false;
        }
    }

    async function fetchRolePermissions(roleId: number): Promise<Permission[]> {
        if (rolePermissions.value[roleId]) {
            return rolePermissions.value[roleId];
        }

        try {
            isLoading.value.rolePermissions = true;
            error.value = null;

            const response = await AdminService.fetchRolePermissions(roleId);
            rolePermissions.value[roleId] = response.items;
            return response.items;
        } catch (err) {
            error.value = 'Ошибка загрузки разрешений роли';
            console.error('Ошибка загрузки разрешений роли:', err);
            return [];
        } finally {
            isLoading.value.rolePermissions = false;
        }
    }

    async function fetchUserPermissions(userUid: string): Promise<Permission[]> {
        if (userPermissions.value[userUid]) {
            return userPermissions.value[userUid];
        }

        try {
            isLoading.value.userPermissions = true;
            error.value = null;

            const response = await AdminService.fetchUserPermissions(userUid);
            userPermissions.value[userUid] = response.items;
            return response.items;
        } catch (err) {
            error.value = 'Ошибка загрузки разрешений пользователя';
            console.error('Ошибка загрузки разрешений пользователя:', err);
            return [];
        } finally {
            isLoading.value.userPermissions = false;
        }
    }

    async function createAuthorizedUser(userData: { login: string; role: string }): Promise<boolean> {
        try {
            isLoading.value.userActions = true;
            error.value = null;

            await AdminService.createAuthorizedUser(userData);
            return true;
        } catch (err) {
            error.value = 'Ошибка создания пользователя';
            console.error('Ошибка создания пользователя:', err);
            return false;
        } finally {
            isLoading.value.userActions = false;
        }
    }

    async function updateAuthorizedUser(userData: { login: string; role: string }): Promise<boolean> {
        try {
            isLoading.value.userActions = true;
            error.value = null;

            await AdminService.updateAuthorizedUser(userData);
            return true;
        } catch (err) {
            error.value = 'Ошибка обновления пользователя';
            console.error('Ошибка обновления пользователя:', err);
            return false;
        } finally {
            isLoading.value.userActions = false;
        }
    }

    async function deleteAuthorizedUser(login: string): Promise<boolean> {
        try {
            isLoading.value.userActions = true;
            error.value = null;

            await AdminService.deleteAuthorizedUser(login);
            return true;
        } catch (err) {
            error.value = 'Ошибка удаления пользователя';
            console.error('Ошибка удаления пользователя:', err);
            return false;
        } finally {
            isLoading.value.userActions = false;
        }
    }

    function getRoleById(roleId: number): Role | undefined {
        return roles.value.find(role => role.id === roleId);
    }

    function getRoleByCode(roleCode: string): Role | undefined {
        return roles.value.find(role => role.code === roleCode);
    }

    function clearError() {
        error.value = null;
    }

    return {
        // State
        roles,
        permissions,
        rolePermissions,
        userPermissions,
        isLoading,
        error,

        // Actions
        fetchRoles,
        fetchPermissions,
        fetchRolePermissions,
        fetchUserPermissions,
        createAuthorizedUser,
        updateAuthorizedUser,
        deleteAuthorizedUser,

        // Getters
        getRoleById,
        getRoleByCode,

        clearError
    };
});