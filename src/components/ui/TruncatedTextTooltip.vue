<template>
  <v-tooltip
    :disabled="!shouldShowTooltip"
    :top="position === 'top'"
    :bottom="position === 'bottom'"
    :left="position === 'left'"
    :right="position === 'right'"
    :max-width="tooltipMaxWidth"
    :open-delay="openDelay"
    :close-delay="closeDelay"
  >
    <template v-slot:activator="{ on, attrs }">
      <div
        v-bind="attrs"
        v-on="on"
        :class="containerClass"
        :style="containerStyle"
        :data-full-text="text"
      >
        {{ displayText }}
      </div>
    </template>
    <div :style="tooltipContentStyle">{{ text }}</div>
  </v-tooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  text: string | null | undefined;
  maxLength?: number;
  maxWidth?: string;
  minWidth?: string;
  width?: string;
  tooltipMaxWidth?: number;
  position?: 'top' | 'bottom' | 'left' | 'right';
  openDelay?: number;
  closeDelay?: number;
  emptyText?: string;
  containerClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  maxLength: 90,
  maxWidth: '200px',
  minWidth: '200px',
  width: '200px',
  tooltipMaxWidth: 400,
  position: 'top',
  openDelay: 200,
  closeDelay: 100,
  emptyText: '-',
  containerClass: 'truncated-text-container',
});

const displayText = computed(() => {
  if (!props.text || props.text.trim() === '') return props.emptyText;
  return props.text.trim();
});

const shouldShowTooltip = computed(() => {
  if (!props.text || props.text.trim() === '' || props.text === props.emptyText) {
    return false;
  }

  // Простая проверка: если текст длиннее maxLength символов
  return props.text.length > props.maxLength;
});

const containerStyle = computed(() => ({
  maxWidth: props.maxWidth,
  minWidth: props.minWidth,
  width: props.width,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: 'block',
}));

const tooltipContentStyle = computed(() => ({
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  maxWidth: `${props.tooltipMaxWidth}px`,
}));
</script>
