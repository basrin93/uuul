<template>
  <div class="status-badge" :class="statusClass" :style="useDynamicStyles ? badgeStyle : {}">
    <span class="status-text">{{ label }}</span>
    <div class="status-indicator" v-if="showIndicator"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useStatusStyles } from '@/composables/useStatusStyles';

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  showIndicator: {
    type: Boolean,
    default: false,
  },
  useDynamicStyles: {
    type: Boolean,
    default: true,
  },
});

// Локальная копия label для реактивности
const statusLabel = ref(props.label);

// Получаем стили статуса из композабла
const { statusClass, badgeStyle } = useStatusStyles(statusLabel);

// Обновляем локальную копию при изменении входного свойства
watch(
  () => props.label,
  newLabel => {
    statusLabel.value = newLabel;
  }
);
</script>

<style scoped lang="sass">
@import 'styles/status-badge.sass'
</style>
