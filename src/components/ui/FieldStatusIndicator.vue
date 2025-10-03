<template>
  <div class="field-status-indicator" :class="status"></div>
</template>

<script setup lang="ts">
interface Props {
  status: 'active' | 'pending' | 'disabled';
}

defineProps<Props>();
</script>

<style scoped lang="sass">
.field-status-indicator
  width: 8px
  height: 8px
  border-radius: 50%
  transition: all 0.3s ease
  flex-shrink: 0

  &.active
    background-color: $alfa_friendly_succes
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2)
    animation: pulse-green 2s infinite

  &.pending
    background-color: $alfa_friendly_yellow
    animation: pulse-yellow 1.5s infinite

  &.disabled
    background-color: $alfa_friendly_background_medium
    opacity: 0.5

// Анимации
@keyframes pulse-green
  0%
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.4)
  70%
    box-shadow: 0 0 0 6px rgba(76, 175, 80, 0)
  100%
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0)

@keyframes pulse-yellow
  0%
    opacity: 1
  50%
    opacity: 0.5
  100%
    opacity: 1
</style>
