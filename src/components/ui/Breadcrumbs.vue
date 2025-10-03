<template>
  <div class="breadcrumbs">
    <router-link
      v-for="(item, index) in items"
      :key="index"
      :to="item.path"
      class="breadcrumbs__item"
      :class="{ 'breadcrumbs__item--active': index === items.length - 1 }"
    >
      {{ item.title }}
    </router-link>
  </div>
</template>

<script setup lang="ts">
interface Breadcrumb {
  title: string;
  path: string;
}

interface BreadcrumbsProps {
  items: Breadcrumb[];
}

defineProps<BreadcrumbsProps>();
</script>

<style lang="sass" scoped>
.breadcrumbs
  display: flex
  align-items: center
  height: 40px

  &__item
    position: relative
    color: $alfa_friendly_background_medium
    text-decoration: none
    font-size: 14px
    padding: 0 12px

    // Разделитель через псевдоэлемент
    &:not(:last-child)::after
      content: '>'
      position: absolute
      right: -4px
      color: $alfa_friendly_background_medium
      opacity: 0.7

    &:hover:not(&--active)
      color: $alfa_primary-blue

    &--active
      color: $alfa_friendly_background_hard
      pointer-events: none
</style>
