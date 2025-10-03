<template>
  <div class="modern-tabs">
    <div class="tabs-container">
      <button
          v-for="(tab, index) in tabs"
          :key="tab.name"
          class="tab-button"
          :class="{
          active: activeTab === index,
          disabled: !hasTabPermission(tab.name)
        }"
          :disabled="!hasTabPermission(tab.name)"
          @click="handleClick(index, tab)"
      >
        <div class="tab-content">
          <span class="tab-label">{{ tab.label }}</span>
          <span class="counter">({{ tab.count }})</span>
          <v-icon
              v-if="!hasTabPermission(tab.name)"
              size="16"
              class="lock-icon"
          >
            mdi-lock
          </v-icon>
        </div>
        <div v-if="activeTab === index" class="active-indicator"></div>
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { StatusGroup } from '@/stores/Shared/statusGroup';
import { defineComponent, PropType, inject } from 'vue';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import PermissionsService from '@/services/Stock/api/Shared/PermissionsService';

interface Tab {
  name: StatusGroup;
  label: string;
  count?: number;
}

export default defineComponent({
  name: 'ModernTabsComponent',
  props: {
    activeTab: {
      type: Number,
      required: true,
    },
    tabs: {
      type: Array as PropType<Tab[]>,
      required: true,
    },
    count: {
      type: Number,
      required: true,
    },
  },
  emits: ['update:activeTab', 'tab-changed'],

  data() {
    return {
      hasCheckedAccess: false
    };
  },

  setup() {
    const { can } = usePermissions();
    const getTabForPermissions = inject<(statusGroup: string) => string>('getTabForPermissions')!;

    const hasTabPermission = (tabName: StatusGroup): boolean => {
      const tabKey = getTabForPermissions(tabName);
      return can(`stock:${tabKey}:view`);
    };

    return {
      hasTabPermission
    };
  },

  computed: {
    hasAnyTabAccess(): boolean {
      if (!this.tabs || this.tabs.length === 0) {
        return false;
      }
      return this.tabs.some(tab => this.hasTabPermission(tab.name));
    }
  },

  watch: {
    tabs: {
      handler() {
        // Проверяем только когда права инициализированы
        if (this.tabs && this.tabs.length > 0 && !this.hasCheckedAccess && PermissionsService.isInitialized.value) {
          const hasAccess = this.hasAnyTabAccess;

          if (!hasAccess) {
            window.dispatchEvent(new CustomEvent('tabs-no-access', {
              detail: {
                message: 'У вас нет доступа ни к одной из вкладок данного раздела. Для получения доступа обратитесь к вашему руководителю.',
                section: 'stock'
              }
            }));
          }

          this.hasCheckedAccess = true;
        }
      },
      immediate: true
    },

    // Проверяем когда права инициализируются
    'PermissionsService.isInitialized': {
      handler(isInitialized) {
        if (isInitialized && this.tabs && this.tabs.length > 0 && !this.hasCheckedAccess) {
          const hasAccess = this.hasAnyTabAccess;

          if (!hasAccess) {
            window.dispatchEvent(new CustomEvent('tabs-no-access', {
              detail: {
                message: 'У вас нет доступа ни к одной из вкладок данного раздела. Для получения доступа обратитесь к вашему руководителю.',
                section: 'stock'
              }
            }));
          }

          this.hasCheckedAccess = true;
        }
      }
    }
  },

  methods: {
    handleClick(index: number, tab: Tab) {
      if (!this.hasTabPermission(tab.name)) return;

      this.$emit('update:activeTab', index);
      this.$emit('tab-changed', tab.name);
    },
  },
});
</script>

<style lang="sass" scoped>
.modern-tabs
  width: 100%
  background-color: #232B34
  height: 64px
  display: flex
  flex-direction: row
  justify-content: flex-start
  align-items: stretch
  position: relative
  border-bottom: 1px solid rgba(173, 178, 189, 0.12)

.tabs-container
  display: flex
  flex-direction: row
  justify-content: flex-start
  align-items: stretch
  height: 100%

.tab-button
  display: flex
  flex-direction: row
  justify-content: center
  align-items: center
  background: transparent
  border: none
  padding: 0 24px
  cursor: pointer
  color: rgba(255, 255, 255, 0.7)
  position: relative
  height: 100%
  min-width: 100px
  will-change: color, background-color

  &:hover:not(.active):not(.disabled)
    color: #fff
    background: rgba(255, 255, 255, 0.04)

  &.active
    color: #fff
    background: rgba(255, 255, 255, 0.08)

  &.disabled
    opacity: 0.5
    cursor: not-allowed
    color: rgba(255, 255, 255, 0.3)

    &:hover
      background: transparent

.tab-content
  display: flex
  flex-direction: row
  justify-content: center
  align-items: center
  gap: 4px
  font-weight: 400

.tab-label
  font-weight: inherit

.counter
  color: rgba(255, 255, 255, 0.7)
  font-weight: 400

.lock-icon
  color: rgba(255, 255, 255, 0.5)
  margin-left: 4px

.active-indicator
  position: absolute
  bottom: 0
  left: 0
  width: 100%
  height: 2px
  background: #1976d2
  transform-origin: center
</style>