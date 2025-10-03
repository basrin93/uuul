<template>
  <div class="responsible-cell">
    <span class="responsible-text">{{ responsibleData.display }}</span>
    <div
      v-if="responsibleData.isBlocked"
      class="tooltip-wrapper"
      @mouseenter="showTooltip = true"
      @mouseleave="showTooltip = false"
    >
      <v-icon color="error" size="small" class="blocked-icon ml-1"> mdi-lock </v-icon>
      <div v-if="showTooltip" class="custom-tooltip">Пользователь заблокирован</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface ResponsibleData {
  display: string;
  isBlocked: boolean;
  uid?: string;
  firstName?: string;
  lastName?: string;
}

defineProps<{
  responsibleData: ResponsibleData;
}>();

const showTooltip = ref(false);
</script>

<style scoped>
.responsible-cell {
  display: flex;
  align-items: center;
  gap: 4px;
}

.responsible-text {
  flex: 1;
}

.tooltip-wrapper {
  position: relative;
  display: inline-block;
}

.blocked-icon {
  flex-shrink: 0;
  cursor: help;
}

.custom-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background-color: #d32f2f;
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 9999;
  margin-bottom: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.custom-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 4px solid transparent;
  border-top-color: #d32f2f;
}
</style>
