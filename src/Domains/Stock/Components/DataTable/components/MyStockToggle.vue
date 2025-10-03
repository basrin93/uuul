<template>
  <div class="my-stock-toggle">
    <v-chip
      :variant="isActive ? 'elevated' : 'outlined'"
      :class="{ 'active-chip': isActive }"
      :disabled="!hasUserAccess"
      @click="handleToggle"
      color="primary"
    >
      <v-icon class="mr-1" size="small">mdi-account-circle</v-icon>
      Мой сток
      <v-icon v-if="isActive" class="ml-1" size="small">mdi-check-circle</v-icon>
    </v-chip>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useStockStore } from '@/Domains/Stock/Stores/stockStore';
import PermissionsService from '@/services/Stock/api/Shared/PermissionsService';

const stockStore = useStockStore();

const hasUserAccess = computed(() => {
  return Boolean(PermissionsService.userUid.value && !stockStore.isLoading);
});

const isActive = computed(() => stockStore.isMyStockOnly);

const handleToggle = () => {
  if (hasUserAccess.value) {
    stockStore.toggleMyStockOnly();
  }
};
</script>

<style scoped lang="sass">
.my-stock-toggle
  padding-right: 16px

:deep(.v-chip)
  margin: 0
  border: 2px solid transparent

  .v-chip__content
    font-weight: 500
    font-size: 13px
</style>
