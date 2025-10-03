<template>
  <div class="admin-panel">
    <v-snackbar
        v-model="showNotification"
        :color="notificationColor"
        :timeout="3000"
        location="top"
        class="mt-12"
    >
      {{ notificationMessage }}
      <template v-slot:actions>
        <v-btn color="white" text @click="hideNotification">
          Закрыть
        </v-btn>
      </template>
    </v-snackbar>

    <div class="admin-header">
      <h1>Панель администратора</h1>
      <p>Управление пользователями, ролями и разрешениями</p>
    </div>

    <v-card class="admin-content-card" elevation="2">
      <v-tabs v-model="currentTab" background-color="transparent" color="primary" grow>
        <v-tab><v-icon left class="mr-2">mdi-account-group</v-icon>Пользователи</v-tab>
        <v-tab><v-icon left class="mr-2">mdi-shield-account</v-icon>Роли</v-tab>
        <v-tab><v-icon left class="mr-2">mdi-key-chain</v-icon>Права</v-tab>
      </v-tabs>

      <v-window v-model="currentTab">
        <v-window-item>
          <div class="admin-section">
            <div class="section-header">
              <div class="header-content">
                <div class="header-info">
                  <h2>Авторизованные пользователи</h2>
                  <p class="text-caption">
                    Найдено {{ filteredUsers.length }} из {{ users.length }} пользователей
                  </p>
                </div>
                <v-btn
                    color="primary"
                    depressed
                    @click="openUserDialog"
                    :disabled="adminStore.isLoading.userActions"
                >
                  <v-icon left>mdi-plus</v-icon>
                  Добавить пользователя
                </v-btn>
              </div>
            </div>

            <div class="section-content">
              <v-text-field
                  v-model="userSearch"
                  label="Поиск по имени, логину или UID"
                  prepend-inner-icon="mdi-magnify"
                  dense
                  clearable
                  outlined
                  class="search-field"
              />

              <div v-if="isLoadingUsers" class="loading-state">
                <v-progress-circular indeterminate color="primary" size="32" />
                <p>Загрузка пользователей...</p>
              </div>

              <div v-else-if="users.length === 0" class="empty-state">
                <v-icon size="64" color="grey">mdi-account-plus</v-icon>
                <h3>В системе еще нет пользователей</h3>
                <p>Добавьте первого, чтобы начать работу</p>
              </div>

              <div v-else-if="filteredUsers.length === 0" class="empty-state">
                <v-icon size="64" color="grey">mdi-account-search</v-icon>
                <h3>Пользователи не найдены</h3>
                <p>Попробуйте изменить поисковый запрос</p>
              </div>

              <div v-else class="users-list">
                <div
                    v-for="user in filteredUsers"
                    :key="user.uid"
                    class="user-item"
                >
                  <div class="user-info">
                    <v-avatar color="primary" size="40">
                      <v-icon color="white">mdi-account</v-icon>
                    </v-avatar>
                    <div class="user-details">
                      <h3>{{ user.employee_display || user.login }}</h3>
                      <p class="text-caption">{{ user.uid }}</p>
                      <v-chip :color="getRoleColor(user.role)" small dark>
                        {{ getRoleName(user.role) }}
                      </v-chip>
                    </div>
                  </div>

                  <div class="user-actions">
                    <v-btn
                        icon
                        small
                        @click="editUser(user)"
                        :disabled="adminStore.isLoading.userActions"
                    >
                      <v-icon>mdi-pencil</v-icon>
                      <v-tooltip activator="parent" bottom>Редактировать</v-tooltip>
                    </v-btn>
                    <v-btn
                        icon
                        small
                        color="info"
                        @click="viewUserPermissions(user)"
                        :disabled="adminStore.isLoading.userPermissions"
                    >
                      <v-icon>mdi-key</v-icon>
                      <v-tooltip activator="parent" bottom>Просмотр прав</v-tooltip>
                    </v-btn>
                    <v-btn
                        icon
                        small
                        color="error"
                        @click="confirmDeleteUser(user)"
                        :disabled="adminStore.isLoading.userActions"
                    >
                      <v-icon>mdi-delete</v-icon>
                      <v-tooltip activator="parent" bottom>Удалить</v-tooltip>
                    </v-btn>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-window-item>

        <v-window-item>
          <div class="admin-section">
            <div class="section-header">
              <div class="header-info">
                <h2>Роли системы</h2>
                <p class="text-caption">{{ adminStore.roles.length }} ролей доступно</p>
              </div>
            </div>
            <div class="section-content">
              <div v-if="adminStore.isLoading.roles" class="loading-state">
                <v-progress-circular indeterminate color="primary" size="32" />
                <p>Загрузка ролей...</p>
              </div>
              <div v-else class="roles-list">
                <v-expansion-panels accordion>
                  <v-expansion-panel
                      v-for="role in adminStore.roles"
                      :key="role.id"
                  >
                    <v-expansion-panel-header @click="handleRoleExpansion(role.id)">
                      <div class="role-header">
                        <v-avatar :color="getRoleColor(role.code)" size="32" class="mr-3">
                          <v-icon color="white" small>mdi-shield-account</v-icon>
                        </v-avatar>
                        <div>
                          <h4>{{ role.name }}</h4>
                          <p class="text-caption mb-0">{{ role.code }}</p>
                        </div>
                        <v-progress-circular
                            v-if="adminStore.isLoading.rolePermissions && adminStore.loadingRoleId === role.id"
                            indeterminate
                            color="primary"
                            size="20"
                            class="ml-4"
                        />
                      </div>
                    </v-expansion-panel-header>
                    <v-expansion-panel-content>
                      <div v-if="adminStore.isLoading.rolePermissions && adminStore.loadingRoleId === role.id" class="loading-permissions">
                        <v-progress-linear indeterminate color="primary" />
                        <p class="text-center mt-2">Загрузка прав...</p>
                      </div>
                      <div v-else-if="adminStore.rolePermissions[role.id]" class="role-permissions">
                        <h5 class="mb-3">Права роли ({{ adminStore.rolePermissions[role.id].length }}):</h5>
                        <div class="permissions-chips">
                          <v-chip
                              v-for="permission in adminStore.rolePermissions[role.id]"
                              :key="permission.id"
                              small
                              outlined
                              class="ma-1"
                          >
                            {{ permission.code }}
                          </v-chip>
                        </div>
                      </div>
                    </v-expansion-panel-content>
                  </v-expansion-panel>
                </v-expansion-panels>
              </div>
            </div>
          </div>
        </v-window-item>

        <v-window-item>
          <div class="admin-section">
            <div class="section-header">
              <div class="header-info">
                <h2>Права системы</h2>
                <p class="text-caption">
                  Найдено {{ filteredPermissions.length }} из {{ adminStore.permissions.length }} прав
                </p>
              </div>
            </div>
            <div class="section-content">
              <v-text-field
                  v-model="permissionSearch"
                  label="Поиск по коду или описанию"
                  prepend-inner-icon="mdi-magnify"
                  dense
                  clearable
                  outlined
                  class="search-field"
              />
              <div v-if="adminStore.isLoading.permissions" class="loading-state">
                <v-progress-circular indeterminate color="primary" size="32"/>
                <p>Загрузка прав...</p>
              </div>
              <div v-else-if="filteredPermissions.length === 0" class="empty-state">
                <v-icon size="64" color="grey">mdi-key-remove</v-icon>
                <h3>Права не найдены</h3>
                <p>Попробуйте изменить поисковый запрос</p>
              </div>
              <div v-else class="permissions-list">
                <div
                    v-for="permission in filteredPermissions"
                    :key="permission.id"
                    class="permission-item"
                >
                  <v-avatar color="grey-lighten-1" size="32">
                    <v-icon color="white" small>mdi-key</v-icon>
                  </v-avatar>
                  <div class="permission-details">
                    <h4>{{ permission.code }}</h4>
                    <p class="permission-description">{{ permission.description }}</p>
                    <v-chip small outlined>
                      {{ permission.action }}
                    </v-chip>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-window-item>
      </v-window>
    </v-card>

    <v-dialog v-model="userDialog" max-width="480px" persistent>
      <v-card>
        <v-card-title class="headline">
          {{ editingUser ? 'Редактирование пользователя' : 'Добавление пользователя' }}
        </v-card-title>
        <v-card-text>
          <v-form ref="userForm" v-model="userFormValid" class="pa-2">
            <v-text-field
                v-model="userFormData.login"
                label="Логин пользователя"
                :rules="[v => !!v || 'Логин обязателен']"
                :disabled="editingUser !== null"
                dense
                outlined
                required
            />
            <v-select
                v-model="userFormData.role"
                :items="adminStore.roles"
                item-text="name"
                item-value="code"
                label="Роль"
                :rules="[v => !!v || 'Роль обязательна']"
                dense
                outlined
                required
            >
              <template #item="{ item }">
                <v-list-item-avatar>
                  <v-avatar :color="getRoleColor(item.code)" size="24">
                    <v-icon color="white" small>mdi-shield-account</v-icon>
                  </v-avatar>
                </v-list-item-avatar>
                <v-list-item-content>
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>
              </template>
            </v-select>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn text @click="closeUserDialog">Отмена</v-btn>
          <v-btn
              color="primary"
              depressed
              @click="saveUser"
              :disabled="!userFormValid"
              :loading="adminStore.isLoading.userActions"
          >
            {{ editingUser ? 'Сохранить' : 'Создать' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="permissionsDialog" max-width="700px">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-avatar color="primary" size="32" class="mr-3">
            <v-icon color="white">mdi-account</v-icon>
          </v-avatar>
          <div>
            <h3>Права пользователя</h3>
            <p class="text-caption mb-0">{{ selectedUser?.employee_display || selectedUser?.login }}</p>
          </div>
          <v-spacer />
          <v-btn icon text @click="permissionsDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-text-field
              v-model="userPermissionSearch"
              label="Поиск по правам"
              prepend-inner-icon="mdi-magnify"
              dense
              clearable
              outlined
              class="mb-4"
          />
          <div v-if="adminStore.isLoading.userPermissions" class="loading-state">
            <v-progress-circular indeterminate color="primary" size="32" />
            <p>Загрузка прав...</p>
          </div>
          <div v-else-if="selectedUserPermissions">
            <p class="subtitle-2 mb-3">
              Найдено прав: {{ filteredUserPermissions.length }}
            </p>
            <div class="permissions-grid">
              <v-chip
                  v-for="permission in filteredUserPermissions"
                  :key="permission.id"
                  small
                  class="ma-1"
                  color="primary"
                  outlined
              >
                {{ permission.code }}
              </v-chip>
            </div>
            <div v-if="filteredUserPermissions.length === 0" class="empty-state">
              <v-icon size="48" color="grey">mdi-key-off</v-icon>
              <p class="text-caption mt-2">Права не найдены</p>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="450px" persistent>
      <v-card>
        <v-card-title class="headline d-flex align-center">
          <v-icon color="error" class="mr-3">mdi-alert-circle-outline</v-icon>
          Подтверждение удаления
        </v-card-title>
        <v-card-text class="pt-4">
          <p>Вы действительно хотите удалить пользователя <br><strong>"{{ userToDelete?.employee_display || userToDelete?.login }}"</strong>?</p>
          <v-alert
              type="error"
              text
              dense
              icon="mdi-trash-can-outline"
              class="mt-4"
          >
            Это действие нельзя отменить.
          </v-alert>
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn text @click="deleteDialog = false">Отмена</v-btn>
          <v-btn
              color="error"
              depressed
              @click="deleteUser"
              :loading="adminStore.isLoading.userActions"
          >
            Удалить
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAdminStore } from '@/stores/Shared/useAdminStore';
import UsersService from '@/services/Stock/api/Shared/UsersService';

interface User {
  uid: string;
  login: string;
  role: string;
  employee_display: string;
  is_active: boolean;
}

const adminStore = useAdminStore();

const currentTab = ref(null);
const showNotification = ref(false);
const notificationMessage = ref('');
const notificationColor = ref('success');
const isLoadingUsers = ref(false);

const hideNotification = () => showNotification.value = false;
const showSuccessNotification = (msg: string) => {
  notificationMessage.value = msg;
  notificationColor.value = 'success';
  showNotification.value = true;
  console.log('✅', msg);
};
const showErrorNotification = (msg: string) => {
  notificationMessage.value = msg;
  notificationColor.value = 'error';
  showNotification.value = true;
  console.error('❌', msg);
};

const permissionSearch = ref('');
const userPermissionSearch = ref('');
const userSearch = ref('');

const users = ref<User[]>([]);

const userDialog = ref(false);
const permissionsDialog = ref(false);
const deleteDialog = ref(false);
const editingUser = ref<User | null>(null);
const selectedUser = ref<User | null>(null);
const selectedUserPermissions = ref<any[] | null>(null);
const userToDelete = ref<User | null>(null);
const userForm = ref<{ validate: () => boolean } | null>(null);
const userFormValid = ref(false);
const userFormData = ref({ login: '', role: '' });

const filteredUsers = computed(() => {
  if (!userSearch.value) return users.value;

  const search = userSearch.value.toLowerCase();
  return users.value.filter(user =>
      (user.employee_display || '').toLowerCase().includes(search) ||
      (user.login || '').toLowerCase().includes(search) ||
      (user.uid || '').toLowerCase().includes(search)
  );
});

const filteredPermissions = computed(() => {
  if (!permissionSearch.value) return adminStore.permissions;

  const search = permissionSearch.value.toLowerCase();
  return adminStore.permissions.filter(permission =>
      permission.code.toLowerCase().includes(search) ||
      permission.description.toLowerCase().includes(search)
  );
});

const filteredUserPermissions = computed(() => {
  if (!selectedUserPermissions.value) return [];
  if (!userPermissionSearch.value) return selectedUserPermissions.value;

  const search = userPermissionSearch.value.toLowerCase();
  return selectedUserPermissions.value.filter(permission =>
      permission.code.toLowerCase().includes(search)
  );
});

function getRoleColor(roleCode: string): string {
  const colors: { [key: string]: string } = {
    'Manager': 'green',
    'Specialist': 'blue',
    'Viewer': 'orange',
    'Admin': 'purple',
    'Support': 'teal',
    'System': 'indigo',
    'Guest': 'grey'
  };
  return colors[roleCode] || 'primary';
}

function getRoleName(roleCode: string): string {
  const role = adminStore.roles.find(r => r.code === roleCode);
  return role?.name || roleCode;
}

function openUserDialog() {
  editingUser.value = null;
  userFormData.value = { login: '', role: '' };
  userDialog.value = true;
}

function editUser(user: User) {
  editingUser.value = user;
  userFormData.value = { login: user.login, role: user.role };
  userDialog.value = true;
}

function closeUserDialog() {
  userDialog.value = false;
  editingUser.value = null;
  userFormData.value = { login: '', role: '' };
}

async function viewUserPermissions(user: User) {
  selectedUser.value = user;
  selectedUserPermissions.value = null;
  userPermissionSearch.value = '';
  permissionsDialog.value = true;

  const userUid = user.uid || user.login;
  selectedUserPermissions.value = await adminStore.fetchUserPermissions(userUid);
}

async function saveUser() {
  if (!userForm.value?.validate()) return;

  console.log('💾 Сохранение пользователя:', userFormData.value);
  let success = false;

  if (editingUser.value) {
    success = await adminStore.updateAuthorizedUser(userFormData.value);
    if (success) {
      await loadUsers();
      showSuccessNotification('Пользователь обновлен');
    }
  } else {
    success = await adminStore.createAuthorizedUser(userFormData.value);
    if (success) {
      await loadUsers();
      showSuccessNotification('Пользователь создан');
    }
  }

  if (!success) {
    showErrorNotification(adminStore.error || 'Произошла ошибка');
  } else {
    closeUserDialog();
  }
}

function confirmDeleteUser(user: User) {
  userToDelete.value = user;
  deleteDialog.value = true;
}

async function deleteUser() {
  if (!userToDelete.value) return;

  console.log('🗑️ Удаление пользователя:', userToDelete.value.login);
  const success = await adminStore.deleteAuthorizedUser(userToDelete.value.login);

  if (success) {
    await loadUsers();
    showSuccessNotification('Пользователь удален');
  } else {
    showErrorNotification(adminStore.error || 'Ошибка удаления');
  }

  deleteDialog.value = false;
  userToDelete.value = null;
}

async function loadUsers() {
  try {
    isLoadingUsers.value = true;
    console.log('🔄 Загрузка списка пользователей');
    const usersData = await UsersService.fetchUsers();
    users.value = usersData.map(user => ({
      ...user,
      login: user.employee_display || user.uid,
      role: user.role || 'Specialist',
    }));
    console.log('✅ Пользователи загружены:', users.value.length);
  } catch (error) {
    console.error('❌ Ошибка при загрузке пользователей:', error);
    showErrorNotification('Ошибка загрузки пользователей');
  } finally {
    isLoadingUsers.value = false;
  }
}

async function handleRoleExpansion(roleId: number) {
  if (adminStore.rolePermissions[roleId]) return;
  console.log('🔍 Загрузка прав роли:', roleId);
  await adminStore.fetchRolePermissions(roleId);
}

onMounted(async () => {
  console.log('🚀 AdminPanel монтируется');
  try {
    await Promise.all([
      adminStore.fetchRoles(),
      adminStore.fetchPermissions(),
      loadUsers()
    ]);
    console.log('✅ Данные загружены');
  } catch (error) {
    console.error('❌ Ошибка загрузки:', error);
    showErrorNotification('Ошибка загрузки данных');
  }
});
</script>

<style lang="sass" scoped>
.admin-panel
  padding: 24px
  max-width: 90vw
  margin: 0 auto

.admin-header
  text-align: center
  margin-bottom: 32px
  h1
    font-size: 2.25rem
    color: $alfa_friendly_background_hard
    margin-bottom: 8px
  p
    color: rgba(0, 0, 0, 0.6)
    font-size: 1rem

.admin-content-card
  border-radius: 12px
  overflow: hidden

.admin-section
  display: flex
  flex-direction: column
  height: calc(100vh - 320px)
  min-height: 500px
  max-height: 700px

.section-header
  padding: 20px 24px
  border-bottom: 1px solid rgba(0, 0, 0, 0.1)
  flex-shrink: 0
  background-color: #fcfcfc

.section-content
  padding: 20px 24px
  overflow-y: auto
  flex-grow: 1
  @include thin-scrollbar

.header-content
  display: flex
  justify-content: space-between
  align-items: center
  width: 100%

.header-info
  h2
    margin: 0 0 4px 0
    font-size: 1.5rem
    color: $alfa_friendly_background_hard
  p
    margin: 0
    color: rgba(0, 0, 0, 0.6)

.loading-state,
.empty-state
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  padding: 48px 24px
  text-align: center
  height: 100%
  h3
    margin: 16px 0 8px 0
    color: $alfa_friendly_background_hard
    font-size: 1.25rem
  p
    margin: 0
    color: rgba(0, 0, 0, 0.6)
    max-width: 300px

.users-list,
.permissions-list
  display: flex
  flex-direction: column
  gap: 12px

.user-item,
.permission-item
  display: flex
  justify-content: space-between
  align-items: center
  padding: 16px
  border: 1px solid rgba(0, 0, 0, 0.08)
  border-radius: 8px
  transition: all 0.2s ease
  &:hover
    border-color: $alfa_primary-blue
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05)

.permission-item
  align-items: flex-start

.user-info
  display: flex
  align-items: center
  gap: 16px

.user-details
  h3
    margin: 0 0 4px 0
    font-size: 1.1rem
    font-weight: 500
    color: $alfa_friendly_background_hard

.user-actions
  display: flex
  gap: 4px

.role-header
  display: flex
  align-items: center
  width: 100%
  h4
    margin: 0
    font-weight: 500

.role-permissions
  .permissions-chips
    max-height: 200px
    overflow-y: auto
    @include thin-scrollbar

.permission-details
  flex-grow: 1
  h4
    margin: 0 0 4px 0
    font-size: 1rem
    color: $alfa_friendly_background_hard
  .permission-description
    margin: 0 0 8px 0
    color: rgba(0, 0, 0, 0.6)
    font-size: 0.9rem

.permissions-grid
  max-height: 400px
  overflow-y: auto
  @include thin-scrollbar
  display: flex
  flex-wrap: wrap
  gap: 4px

.search-field
  margin-bottom: 20px
</style>