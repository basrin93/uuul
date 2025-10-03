<template>
  <div class="tags-cell">
    <div
      v-for="(tagData, index) in processedTags"
      :key="index"
      class="tag-chip"
      :class="`tag-chip--${tagData.type}`"
    >
      <div class="tag-indicator"></div>
      <span class="tag-text">{{ tagData.text }}</span>
    </div>
    <span v-if="showNoTags" class="no-tags">{{ tags }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  tags: string[] | string;
}>();

const showNoTags = computed(() => {
  return (
    typeof props.tags === 'string' ||
    !props.tags ||
    !Array.isArray(props.tags) ||
    props.tags.length === 0
  );
});

const processedTags = computed(() => {
  if (
    typeof props.tags === 'string' ||
    !props.tags ||
    !Array.isArray(props.tags) ||
    props.tags.length === 0
  ) {
    return [];
  }

  const tagMapping: Record<string, { text: string; type: string }> = {
    Revaluation: {
      text: 'Переоценка',
      type: 'warning',
    },
    DataIncompleteness: {
      text: 'Неполнота данных',
      type: 'error',
    },
    Comment: {
      text: 'Комментарий',
      type: 'info',
    },
  };

  return props.tags.map(tag => {
    const mappedTag = tagMapping[tag];
    return (
      mappedTag || {
        text: tag,
        type: 'default',
      }
    );
  });
});
</script>

<style scoped lang="sass">
.tags-cell
  display: flex
  flex-wrap: wrap
  gap: 4px
  align-items: flex-start
  width: 100%

  .tag-chip
    display: inline-flex
    align-items: center
    gap: 3px
    padding: 3px 8px
    border-radius: 12px
    font-size: 11px
    font-weight: 500
    border: 1px solid
    position: relative
    transition: all 0.15s ease
    backdrop-filter: blur(4px)
    -webkit-backdrop-filter: blur(4px)
    flex-shrink: 0
    min-width: 0

    &--warning
      background: rgba(254, 233, 132, 0.2)
      color: darken($alfa_friendly_yellow, 45%)
      border-color: rgba($alfa_friendly_yellow, 0.4)

      .tag-indicator
        background: $alfa_friendly_yellow

    &--error
      background: rgba(255, 92, 92, 0.15)
      color: darken($alfa_friendly_red, 25%)
      border-color: rgba($alfa_friendly_red, 0.4)

      .tag-indicator
        background: $alfa_friendly_red

    &--info
      background: rgba(126, 179, 255, 0.15)
      color: darken($alfa_friendly_blue, 35%)
      border-color: rgba($alfa_friendly_blue, 0.4)

      .tag-indicator
        background: $alfa_friendly_blue

    &--success
      background: rgba(76, 175, 80, 0.15)
      color: darken($alfa_friendly_succes, 25%)
      border-color: rgba($alfa_friendly_succes, 0.4)

      .tag-indicator
        background: $alfa_friendly_succes

    &--default
      background: rgba(173, 178, 189, 0.12)
      color: $alfa_friendly_background_hard
      border-color: rgba($alfa_friendly_background_medium, 0.3)

      .tag-indicator
        background: $alfa_friendly_background_medium

    .tag-indicator
      width: 5px
      height: 5px
      border-radius: 50%
      flex-shrink: 0

    .tag-text
      font-weight: 500
      white-space: nowrap
      overflow: hidden
      text-overflow: ellipsis

  .no-tags
    color: $alfa_friendly_background_medium
    font-size: 12px
    font-style: italic
</style>
