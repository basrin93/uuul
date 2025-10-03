<template>
  <v-app dark>
    <Sidebar />
    <v-main class="main-content">
      <v-app-bar dense color="primary" dark>
        <v-toolbar-items>
          <v-btn text class="accent white--text" to="/">
            <v-img width="100" :src="logo"></v-img>
          </v-btn>
        </v-toolbar-items>
        <v-spacer></v-spacer>
        <user-bar />
      </v-app-bar>

      <AccessDeniedBanner
          :show="showAuthError"
          :message="authErrorMessage"
          :action-text="getActionButtonText()"
          @action="handleAuthError"
      />

      <AccessDeniedBanner
          :show="showTabsNoAccess"
          :message="tabsNoAccessMessage"
          action-text="Понятно"
          @action="handleTabsNoAccess"
      />

      <div class="content-wrapper">
        <router-view />
        <notification-panel />
      </div>

      <v-snackbar
          v-model="showServerError"
          :timeout="-1"
          color="error"
          bottom
          right
          multi-line
          max-width="450"
      >
        <div class="d-flex align-center">
          <v-icon class="mr-2">mdi-alert-circle</v-icon>
          <div>
            <div class="font-weight-medium">Ошибка</div>
            <div class="text-caption">{{ serverErrorMessage }}</div>
          </div>
        </div>
        <template v-slot:action="{ attrs }">
          <div class="d-flex flex-column">
            <div class="d-flex mb-1" v-if="shouldShowReloadButton()">
              <v-btn
                  color="white"
                  outlined
                  small
                  v-bind="attrs"
                  @click="reloadPage"
                  class="mr-2"
              >
                Обновить
              </v-btn>
              <v-btn
                  color="white"
                  outlined
                  small
                  v-bind="attrs"
                  @click="clearCacheAndReload"
              >
                Сбросить кеш
              </v-btn>
            </div>
            <v-btn
                color="white"
                outlined
                small
                v-bind="attrs"
                @click="showServerError = false"
                class="align-self-end"
            >
              Закрыть
            </v-btn>
          </div>
        </template>
      </v-snackbar>
    </v-main>
  </v-app>
</template>

<script>
import Vue from 'vue';
import Sidebar from '@/components/ui/layout/Sidebar.vue';
import UserBar from '@/components/auth/UserBar.vue';
import NotificationPanel from '@/components/notifications/NotificationPanel.vue';
import AccessDeniedBanner from '@/components/ui/banners/AccessDeniedBanner.vue';
import PermissionsService from '@/services/Stock/api/Shared/PermissionsService';
import container from '@/inversify.config';

const image = require('@/assets/alfaleasing_white.png');

export default Vue.extend({
  name: 'App',
  components: {
    Sidebar,
    'user-bar': UserBar,
    'notification-panel': NotificationPanel,
    AccessDeniedBanner,
  },
  data() {
    return {
      logo: image,
      showAuthError: false,
      authErrorMessage: '',
      authErrorType: '',
      showServerError: false,
      serverErrorMessage: '',
      serverErrorStatus: null,
      showTabsNoAccess: false,
      tabsNoAccessMessage: '',
    };
  },
  created() {
    window.addEventListener('auth-error', this.onAuthError);
    window.addEventListener('server-error', this.onServerError);
    window.addEventListener('tabs-no-access', this.onTabsNoAccess);
  },
  async mounted() {
    await this.initPermissions();
  },
  beforeDestroy() {
    window.removeEventListener('auth-error', this.onAuthError);
    window.removeEventListener('server-error', this.onServerError);
    window.removeEventListener('tabs-no-access', this.onTabsNoAccess);
    PermissionsService.destroy();
  },
  methods: {
    async initPermissions() {
      try {
        const authService = container.get('AuthService');
        const user = await authService.getUser();

        if (user) {
          console.log('User already authenticated, initializing permissions...');
          await PermissionsService.initialize();
        } else {
          console.log('No active user session, waiting for login...');
        }
      } catch (error) {
        console.error('Ошибка при начальной проверке прав пользователя:', error);
      }
    },

    onAuthError(event) {
      if (event.detail) {
        this.showAuthError = true;
        this.authErrorMessage = event.detail.message || 'Ошибка авторизации';
        this.authErrorType = event.detail.type || 'unknown';
      }
    },

    onServerError(event) {
      if (event.detail?.message) {
        this.serverErrorMessage = event.detail.message;
        this.serverErrorStatus = event.detail.status;
        this.showServerError = true;
      }
    },

    onTabsNoAccess(event) {
      if (event.detail?.message) {
        this.tabsNoAccessMessage = event.detail.message;
        this.showTabsNoAccess = true;
      }
    },

    handleTabsNoAccess() {
      this.showTabsNoAccess = false;
    },

    shouldShowReloadButton() {
      return this.serverErrorStatus && [500, 502, 503, 504].includes(this.serverErrorStatus);
    },

    reloadPage() {
      window.location.reload();
    },

    clearCacheAndReload() {
      try {
        localStorage.clear();
        sessionStorage.clear();

        if ('caches' in window && typeof caches !== 'undefined') {
          caches.keys().then(cacheNames => {
            const deletePromises = cacheNames.map(cacheName => {
              return caches.delete(cacheName);
            });
            return Promise.all(deletePromises);
          }).catch(error => {
            console.warn('Не удалось очистить кеш браузера:', error);
          }).finally(() => {
            window.location.reload(true);
          });
        } else {
          window.location.reload(true);
        }
      } catch (error) {
        console.error('Ошибка при очистке кеша:', error);
        window.location.reload();
      }
    },

    getActionButtonText() {
      switch (this.authErrorType) {
        case 'session_expired':
          return 'Обновить страницу';
        case 'access_denied':
          return 'Понятно';
        default:
          return 'Понятно';
      }
    },

    handleAuthError() {
      if (this.authErrorType === 'session_expired') {
        window.location.reload();
      } else {
        this.showAuthError = false;
      }
    },

    async logout() {
      try {
        const authService = container.get('AuthService');
        await authService.logout();
      } catch (error) {
        console.error('Ошибка при выходе из системы:', error);
      }
    },
  },
});
</script>

<style lang="sass" scoped>
.main-content
  @include flex-col
  height: 100vh
  overflow: hidden

.content-wrapper
  padding: 8px

.v-tabs
  border-radius: 12px

:deep(.table-grid)
  @include thin-scrollbar
</style>