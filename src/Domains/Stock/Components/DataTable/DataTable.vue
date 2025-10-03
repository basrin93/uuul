<template>
  <div class="relative">
    <EditModePanel
        v-if="isEditMode"
        :all-items="Array.from(selectedItemsMap.values())"
        :selected-item-uids="selectedItemUids"
        @save="handleSave"
        @cancel="cancelEditing"
    />

    <div class="d-flex justify-space-between">
      <TableColumnNavigation :headers="headers" class="mb-4" />
      <div class="d-flex justify-space-between mb-4">
        <FilterSwitchActive />
        <MyStockToggle />
      </div>
    </div>

    <div class="table-wrapper" :class="{ 'edit-mode': isEditMode }" ref="tableWrapper">
      <EmptySearchBanner
          v-if="showEmptySearch"
          :search-query="props.search"
          @reset-search="$emit('reset-search')"
      />

      <EmptyFilterBanner v-if="showEmptyFilterBanner" @reset-filters="$emit('reset-filters')" />

      <v-data-table
          ref="dataTable"
          :headers="visibleHeadersWithIndex"
          :items="visibleItems"
          :page="page"
          :items-per-page="itemsPerPage"
          :loading="false"
          class="elevation-1 scrollable-table improved-table"
          :class="{ 'table-edit-mode': isEditMode, 'skeleton-loading': shouldShowSkeleton }"
          item-key="uid"
          :footer-props="customFooterProps"
          @click:row="handleRowClick"
          @update:page="handlePageChange"
          @update:items-per-page="handleItemsPerPageChange"
          hover
          show-select
          :value="selectedVisibleItems"
          @item-selected="handleItemSelect"
          @toggle-select-all="handleSelectAllToggle"
      >
        <template #item.index="{ index, item }">
          <TableColumnRenderer
              :item="item"
              field-path="index"
              :index="calculateItemIndex(index)"
              :search="props.search"
          />
        </template>

        <template v-for="header in visibleHeaders" #[`item.${header.value}`]="{ item }">
          <TableColumnRenderer :item="item" :field-path="header.value" :search="props.search" />
        </template>
      </v-data-table>
    </div>

    <div class="text-center pt-2 d-flex align-center justify-center">
      <v-pagination
          v-model="page"
          :length="pageCount"
          :total-visible="7"
          :disabled="shouldShowSkeleton"
      />
    </div>

    <FloatingCopyButton
        :table-selector="'.improved-table'"
        :get-header-text="getHeaderTextByIndex"
        @copy="handleCopy"
    />

    <v-snackbar v-model="showSnackbar" :timeout="2000" color="success" location="top">
      {{ snackbarText }}
    </v-snackbar>

    <TableSorting
        ref="tableSortingRef"
        :headers="headers"
        :sort-by="sortBy"
        :sort-desc="sortDesc"
        :is-edit-mode="isEditMode"
        :should-show-skeleton="shouldShowSkeleton"
        @update:sort="sort => $emit('update:sort', sort)"
    />

    <SkeletonStyles />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { FooterProps, Header, Item } from '@/types';

import TableColumnRenderer from './components/CustomTableColumn.vue';
import SkeletonStyles from '@/components/ui/skeletons/SkeletonStyles.vue';
import EditModePanel from '@/Domains/Stock/Components/DataTable/MassEditComponents/Main/EditModePanel.vue';
import EmptySearchBanner from '@/Domains/Stock/Components/DataTable/components/banners/EmptySearchBanner.vue';
import EmptyFilterBanner from './components/banners/EmptyFilterBanner.vue';
import FloatingCopyButton from '@/Domains/Stock/Components/DataTable/components/FloatingCopyButton.vue';
import TableSorting from '@/Domains/Stock/Components/DataTable/components/TableSorting.vue';
import TableColumnNavigation from '@/Domains/Stock/Components/DataTable/components/TableColumnNavigation.vue';
import FilterSwitchActive from '@/Domains/Stock/Components/DataTable/modals/filters/FilterSwitchActive.vue';
import MyStockToggle from './components/MyStockToggle.vue';

import { usePagination } from '@/Domains/Stock/Composables/table/usePagination';
import { useCopyToClipboard } from '@/Domains/Stock/Composables/table/useCopyToClipboard';
import { useTableRowClick } from '@/composables/useTableRowClick';
import { useProgressiveSkeleton } from '@/components/ui/skeletons/useProgressiveSkeleton';

interface DataTableProps {
  headers: Header[];
  items: Item[];
  footerProps: FooterProps;
  search: string;
  totalCount: number;
  loading: boolean;
  sortBy: string[];
  sortDesc: boolean[];
  isEditMode?: boolean;
  searchLoading?: boolean;
  activeFiltersCount?: number;
}
const props = withDefaults(defineProps<DataTableProps>(), {
  isEditMode: false,
  searchLoading: false,
  activeFiltersCount: 0,
});

const emit = defineEmits([
  'update:page',
  'update:items-per-page',
  'update:sort',
  'save',
  'cancel',
  'reset-search',
  'reset-filters',
]);

const dataTable = ref(null);
const tableSortingRef = ref(null);
const tableWrapper = ref(null);

const visibleCount = ref(30);
const LOAD_MORE_THRESHOLD = 200;
const ITEMS_PER_LOAD = 25;

const selectedItemUids = ref(new Set<string>());
const selectedItemsMap = ref(new Map<string, Item>());

const shouldShowSkeleton = computed(() => props.loading || props.searchLoading);
const showEmptySearch = computed(
    () => props.search?.trim() && props.items.length === 0 && !shouldShowSkeleton.value
);
const showEmptyFilterBanner = computed(
    () =>
        !props.search?.trim() &&
        props.activeFiltersCount > 0 &&
        props.items.length === 0 &&
        !shouldShowSkeleton.value
);
const visibleHeaders = computed(() => props.headers?.filter(header => header.visible) || []);
const visibleHeadersWithIndex = computed(() => tableSortingRef.value?.visibleHeadersWithIndex || []);

const { displayItems } = useProgressiveSkeleton(
    computed(() => props.items),
    itemsPerPage,
    shouldShowSkeleton,
    computed(() => props.headers)
);

const visibleItems = computed(() => {
  if (shouldShowSkeleton.value) {
    return displayItems.value;
  }
  return displayItems.value.slice(0, visibleCount.value);
});

const selectedVisibleItems = computed(() => {
  return visibleItems.value.filter(item => selectedItemUids.value.has(item.uid));
});

const {
  page,
  pageCount,
  itemsPerPage,
  calculateItemIndex,
  handlePageChange,
  handleItemsPerPageChange,
} = usePagination({
  totalCount: computed(() => props.totalCount),
  onPageChange: page => emit('update:page', page),
  onItemsPerPageChange: itemsPerPage => emit('update:items-per-page', itemsPerPage),
});

const { showSnackbar, snackbarText, copyToClipboard } = useCopyToClipboard();
const { handleRowClick: baseHandleRowClick } = useTableRowClick();

const customFooterProps = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value + 1;
  const end = Math.min(
      (page.value - 1) * itemsPerPage.value + itemsPerPage.value,
      props.totalCount
  );
  return {
    ...props.footerProps,
    itemsPerPage: itemsPerPage.value,
    pageCount: pageCount.value,
    itemsLength: props.totalCount,
    pageText: `${start}-${end} из ${props.totalCount}`,
  };
});

function handleItemSelect({ item, value }: { item: Item; value: boolean }) {
  const newSet = new Set(selectedItemUids.value);
  if (value) {
    newSet.add(item.uid);
    selectedItemsMap.value.set(item.uid, item);
  } else {
    newSet.delete(item.uid);
    selectedItemsMap.value.delete(item.uid);
  }
  selectedItemUids.value = newSet;
}

function handleSelectAllToggle({ value }: { value: boolean }) {
  if (value) {
    const newSet = new Set(selectedItemUids.value);
    const allRealItems = displayItems.value.filter(item => !item._skeleton);

    allRealItems.forEach(item => {
      newSet.add(item.uid);
      selectedItemsMap.value.set(item.uid, item);
    });

    selectedItemUids.value = newSet;
  } else {
    const newSet = new Set(selectedItemUids.value);
    displayItems.value.forEach(item => {
      newSet.delete(item.uid);
      selectedItemsMap.value.delete(item.uid);
    });
    selectedItemUids.value = newSet;
  }
}

const handleScroll = () => {
  if (!tableWrapper.value || shouldShowSkeleton.value) return;

  const wrapper = tableWrapper.value.querySelector('.v-data-table__wrapper');
  if (!wrapper) return;

  const { scrollTop, scrollHeight, clientHeight } = wrapper;
  const distanceToBottom = scrollHeight - scrollTop - clientHeight;

  if (distanceToBottom < LOAD_MORE_THRESHOLD && visibleCount.value < displayItems.value.length) {
    visibleCount.value = Math.min(visibleCount.value + ITEMS_PER_LOAD, displayItems.value.length);
  }
};

function handleRowClick(event: Event, row: any) {
  if (row.item._skeleton || shouldShowSkeleton.value || props.isEditMode) return;
  baseHandleRowClick(event, row);
}

async function handleSave(payload: any) {
  emit('save', payload);
}

function cancelEditing() {
  emit('cancel');
}

function getHeaderTextByIndex(index: number): string {
  const headers = visibleHeadersWithIndex.value;
  return index > 0 && index < headers.length + 1 ? headers[index - 1].text : 'Значение';
}

function handleCopy({ text, header }) {
  copyToClipboard(text, header || 'Значение');
}

watch(
    () => props.isEditMode,
    isEditing => {
      if (!isEditing) {
        selectedItemUids.value = new Set();
        selectedItemsMap.value.clear();
        visibleCount.value = 30;
      }
      setTimeout(() => tableSortingRef.value?.reinitializeSorting(), 0);
    }
);

watch(
    () => props.items,
    () => {
      visibleCount.value = 30;
    }
);

onMounted(() => {
  nextTick(() => {
    const wrapper = tableWrapper.value?.querySelector('.v-data-table__wrapper');
    if (wrapper) {
      wrapper.addEventListener('scroll', handleScroll, { passive: true });
    }
  });
});

onUnmounted(() => {
  const wrapper = tableWrapper.value?.querySelector('.v-data-table__wrapper');
  if (wrapper) {
    wrapper.removeEventListener('scroll', handleScroll);
  }
});
</script>

<style lang="sass" scoped>
@import "styles/DataTable"

.table-wrapper
  .improved-table
    :deep(.v-data-table__wrapper)
      overflow-y: auto
</style>