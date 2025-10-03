<template>
  <div class="empty-search-banner">
    <div class="empty-search-content">
      <v-icon size="48" color="grey-darken-1" class="mb-3"> mdi-magnify-close </v-icon>

      <h3 class="empty-search-title">Ничего не найдено</h3>

      <p class="empty-search-text">По запросу "{{ searchQuery }}" результатов не найдено</p>

      <v-btn
        color="primary"
        variant="outlined"
        prepend-icon="mdi-refresh"
        @click="$emit('reset-search')"
        class="mt-4"
      >
        Сбросить поиск
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  searchQuery: string;
}>();

defineEmits<{
  'reset-search': [];
}>();
</script>

<style lang="sass" scoped>
.empty-search-banner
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

.empty-search-content
  text-align: center
  padding: 32px
  max-width: 400px

.empty-search-title
  color: #424242
  font-weight: 500
  margin-bottom: 8px
  font-size: 20px

.empty-search-text
  color: #757575
  margin-bottom: 0
  font-size: 14px
  line-height: 1.4
</style>
