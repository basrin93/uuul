<template>
  <div class="action-buttons">
    <Button
        v-show="!isArchiveTab && !isEditMode"
        label="Обработка"
        :icon="!canEdit ? 'mdi-lock' : 'mdi-pencil'"
        :class="{ 'disabled-button': !isEditFeatureEnabled || !canEdit }"
        :disabled="!isEditFeatureEnabled || !canEdit"
        @click="toggleEditMode"
    />

    <Button
        v-show="!isArchiveTab && isEditMode"
        label="Отмена обработки"
        icon="mdi-close"
        color="error"
        @click="toggleEditMode"
    />

    <div class="filter-button-container action-buttons" :class="{ 'disabled-button': isEditMode }">
      <div v-show="displayFiltersCount > 0" class="filter-badge">
        {{ displayFiltersCount }}
      </div>

      <Button
          id="filters-trigger"
          class="filter-button"
          :class="{ 'has-filters': displayFiltersCount > 0 }"
          label="Фильтры"
          icon="mdi-filter"
          :disabled="isEditMode"
          @click="openFilters"
      />

      <div
          v-show="displayFiltersCount > 0"
          class="filter-reset-button"
          :disabled="isEditMode"
          @click="resetFilters"
      >
        <v-progress-circular
            v-if="isResettingFilters"
            :size="16"
            :width="2"
            indeterminate
            color="grey-darken-1"
        />
        <v-icon v-else size="12" color="grey-darken-1">mdi-close</v-icon>
      </div>
    </div>

    <Button
        label="Параметры"
        icon="mdi-cog"
        :class="{ 'disabled-button': isEditMode }"
        :disabled="isEditMode"
        @click="openSettings"
    />

    <Button
        label="Скачать Excel"
        :icon="!canDownloadExcel ? 'mdi-lock' : 'mdi-file-excel'"
        :class="{ 'disabled-button': isEditMode || !canDownloadExcel }"
        :disabled="isEditMode || !canDownloadExcel"
        @click="handleExcelDownload"
    />

    <Button
        v-show="isValuationHistoryEnabled"
        label="Загрузить оценку"
        :icon="!canUploadValuation ? 'mdi-lock' : 'mdi-file-upload'"
        :class="{ 'disabled-button': isEditMode || !canUploadValuation }"
        :disabled="isEditMode || !canUploadValuation"
        @click="handlePriceImport"
    />

    <FilterDialog ref="filterDialogRef" />
  </div>
</template>

<script setup lang="ts">
import Button from '@/components/ui/buttons/Button.vue';
import FilterDialog from '@/Domains/Stock/Components/DataTable/modals/filters/FilterDialog.vue';
import { useFeatures } from '@/composables/useFeatures';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { computed, ref } from 'vue';

interface Props {
  isEditMode?: boolean;
  isArchiveTab?: boolean;
  activeFiltersCount?: number;
  isResettingFilters?: boolean;
  currentTab?: string;
}

const props = withDefaults(defineProps<Props>(), {
  isEditMode: false,
  isArchiveTab: false,
  activeFiltersCount: 0,
  isResettingFilters: false,
  currentTab: 'all_stock'
});

const emit = defineEmits<{
  (e: 'downloadExcel'): void;
  (e: 'openFilters'): void;
  (e: 'openSettings'): void;
  (e: 'uploadPrices'): void;
  (e: 'toggleEditMode'): void;
  (e: 'resetFilters'): void;
}>();

const { isEnabled } = useFeatures();
const { can } = usePermissions();

const filterDialogRef = ref(null);

const canEdit = computed(() => {
  const tab = props.currentTab || 'all_stock';
  const permission = `stock:${tab}:mass_processing:stock_edit:edit`;
  return can(permission);
});

const canDownloadExcel = computed(() => {
  const tab = props.currentTab || 'all_stock';
  const permission = `stock:${tab}:report_sp:download`;
  return can(permission);
});

const canUploadValuation = computed(() => {
  const tab = props.currentTab || 'all_stock';
  const permission = `stock:${tab}:valuation_file:upload`;
  return can(permission);
});

const displayFiltersCount = computed(() =>
    props.isResettingFilters ? 0 : props.activeFiltersCount
);

const isValuationHistoryEnabled = isEnabled('VALUATION_HISTORY');
const isEditFeatureEnabled = isEnabled('EDIT_MODE');

function handleExcelDownload(): void {
  if (props.isEditMode) return;
  emit('downloadExcel');
}

function handlePriceImport(): void {
  if (props.isEditMode || !canUploadValuation.value) return;
  emit('uploadPrices');
}

function openFilters(): void {
  if (props.isEditMode) return;
  emit('openFilters');
}

function openSettings(): void {
  if (props.isEditMode) return;
  emit('openSettings');
}

function toggleEditMode(): void {
  emit('toggleEditMode');
}

function resetFilters(): void {
  if (props.isEditMode) return;
  emit('resetFilters');
}
</script>

<style lang="sass" scoped>
.action-buttons
  display: flex
  justify-content: flex-end
  align-items: center
  gap: 8px

.disabled-button
  opacity: 0.5
  cursor: not-allowed

.filter-button-container
  position: relative

.filter-badge
  position: absolute
  left: 0
  top: -8px
  min-width: 20px
  height: 20px
  border-radius: 10px
  background: $alfa_friendly_red
  color: white
  font-size: 12px
  font-weight: 500
  display: flex
  justify-content: center
  align-items: center
  z-index: 1
  padding: 0 6px

.filter-reset-button
  position: absolute
  right: -8px
  top: -8px
  width: 20px
  height: 20px
  border-radius: 50%
  background: $alfa_friendly_background_ultra_light
  border: 1px solid $alfa_friendly_background_medium
  display: flex
  justify-content: center
  align-items: center
  cursor: pointer
  transition: all 0.2s ease
  z-index: 1

  &:hover:not([disabled])
    background: $alfa_friendly_background_light
    transform: scale(1.1)

  &[disabled]
    opacity: 0.6
    cursor: not-allowed
    pointer-events: none

button
  min-height: 36px

:deep(.has-filters .v-btn),
:deep(.filter-button.has-filters)
  background-color: $alfa_friendly_light_blue !important
  border-color: $alfa_friendly_light_blue !important
  color: $alfa_primary-blue !important
</style>