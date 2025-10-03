<template>
  <div class="empty-banner">
    <div class="empty-content">
      <v-icon size="48" color="grey-darken-1" class="mb-3"> mdi-filter-off-outline </v-icon>

      <h3 class="empty-title">Ничего не найдено</h3>

      <p class="empty-text">Попробуйте изменить или сбросить фильтры, чтобы увидеть результаты.</p>

      <v-btn
          color="primary"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="$emit('reset-filters')"
          class="mt-4"
      >
        Сбросить фильтры
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  'reset-filters': [];
}>();
</script>

<style lang="sass" scoped>
.empty-banner
  position: absolute
  top: 0
  left: 0
  right: 0
  bottom: 0
  background: rgba(255, 255, 255, 0.95)
  backdrop-filter: blur(2px)
  z-index: 999
  display: flex
  align-items: center
  justify-content: center
  min-height: 400px

.empty-content
  text-align: center
  padding: 32px
  max-width: 400px

.empty-title
  color: #424242
  font-weight: 500
  margin-bottom: 8px
  font-size: 20px

.empty-text
  color: #757575
  margin-bottom: 0
  font-size: 14px
  line-height: 1.4
</style>
