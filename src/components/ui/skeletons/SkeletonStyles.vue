<template>
  <!-- Компонент только для стилей -->
</template>

<script setup>
// Пустой скрипт
</script>

<style lang="sass">
// Переменные
$skeleton-bg: #f8f9fa
$skeleton-shimmer: rgba(255, 255, 255, 0.9)

// КЛЮЧЕВАЯ ОПТИМИЗАЦИЯ: Одна анимация на весь контейнер
.skeleton-loading
  position: relative
  overflow: hidden // Предотвращаем горизонтальный скролл

  // Создаем единый shimmer overlay для всего контейнера
  &::before
    content: ''
    position: absolute
    top: 0
    left: 0
    width: 100%
    height: 100%
    background: linear-gradient(90deg, transparent 20%, $skeleton-shimmer 50%, transparent 80%)
    animation: skeleton-shimmer 1.5s ease-in-out infinite
    will-change: transform
    pointer-events: none
    z-index: 1
    // Критично для производительности
    contain: layout
    // ЖЕСТКОЕ ОГРАНИЧЕНИЕ ОБЛАСТИ АНИМАЦИИ
    overflow: hidden
    clip-path: inset(0)
    transform-origin: center

@keyframes skeleton-shimmer
  0%
    transform: translateX(-100%)
  100%
    transform: translateX(100%)

// Базовый миксин БЕЗ анимации
@mixin skeleton-base
  background-color: $skeleton-bg
  border-radius: 3px
  height: 16px
  width: 100%
  position: relative
  overflow: hidden
  // Убираем will-change и анимацию из элементов
  contain: layout style

// Оптимизация для браузера - убираем reflow/repaint
.skeleton-loading
  // ЖЕСТКИЙ БЛОК СКРОЛЛА НА ВСЕХ УРОВНЯХ
  overflow-x: hidden!important
  overflow-y: auto!important

  // ДОБАВЛЯЕМ: жесткий контроль переполнения для Vuetify таблицы
  :deep(.v-data-table)
    overflow-x: hidden!important
    overflow-y: auto!important

  :deep(.v-data-table__wrapper)
    overflow-x: hidden!important
    overflow-y: auto!important

  :deep(.v-table__wrapper)
    overflow-x: hidden!important
    overflow-y: auto!important

  :deep(.v-table)
    overflow-x: hidden!important
    overflow-y: auto!important

  :deep(table)
    overflow-x: hidden!important
    overflow-y: auto!important
    table-layout: fixed!important

  :deep(tbody)
    overflow-x: hidden!important

  :deep(tr)
    overflow-x: hidden!important

  :deep(td)
    overflow: hidden!important
    white-space: nowrap!important

  // Одна операция для всех элементов
  :deep(.v-data-table__tr)
    cursor: default
    pointer-events: none

    &:hover
      background-color: transparent

  :deep(.sortable-header)
    pointer-events: none

// Размеры скелетонов
.skeleton-index
  @include skeleton-base
  width: 20px
  height: 14px

.skeleton-badge
  @include skeleton-base
  width: 80px
  height: 22px
  border-radius: 11px

.skeleton-text-short
  @include skeleton-base
  width: 60px

.skeleton-text-medium
  @include skeleton-base
  width: 120px

.skeleton-text-long
  @include skeleton-base
  width: 180px

.skeleton-tags
  @include skeleton-base
  width: 100px
  height: 20px
  border-radius: 10px

// Альтернативный подход - статичные скелетоны без анимации
.skeleton-loading.static-mode
  &::before
    display: none

  .skeleton-index,
  .skeleton-badge,
  .skeleton-text-short,
  .skeleton-text-medium,
  .skeleton-text-long,
  .skeleton-tags
    background: linear-gradient(90deg, $skeleton-bg 30%, lighten($skeleton-bg, 3%) 50%, $skeleton-bg 70%)
    background-size: 200% 100%

// Убираем анимацию появления для максимальной скорости
:deep(.v-data-table__tr):not(.skeleton-row)
  opacity: 1

// Минимальные стили для блокировки
.skeleton-loading
  :deep(.v-pagination)
    pointer-events: none!important
    opacity: 0.7

// Режим производительности
.skeleton-loading.performance-mode
  &::before
    animation-duration: 2s
    animation-timing-function: linear

// Медиа-запрос для отключения анимации на слабых устройствах
@media (prefers-reduced-motion: reduce)
  .skeleton-loading::before
    animation: none

  .skeleton-loading
    .skeleton-index,
    .skeleton-badge,
    .skeleton-text-short,
    .skeleton-text-medium,
    .skeleton-text-long,
    .skeleton-tags
      background: $skeleton-bg

// Специальная оптимизация для больших таблиц
.skeleton-loading.large-dataset
  &::before
    animation-duration: 2.5s
    opacity: 0.7
</style>
