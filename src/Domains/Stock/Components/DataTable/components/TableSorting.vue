<template>
  <div></div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import { Header, SortOrder } from '@/types';

interface Props {
  headers: Header[];
  sortBy: string[];
  sortDesc: boolean[];
  isEditMode: boolean;
  shouldShowSkeleton: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits(['update:sort']);

let observer: MutationObserver | null = null;

const visibleHeadersWithIndex = computed(() => {
  const headersList = [{ text: '№', value: 'index', sortable: false, width: '68px', code: 'index' }];

  if (props.headers) {
    const filteredHeaders = props.headers
        .filter(header => header.visible)
        .map(header => ({
          ...header,
          sortColumn: header.value_path,
        }));

    headersList.push(...filteredHeaders);
  }

  return headersList;
});

function getSortOrder(column: string): SortOrder | null {
  const index = props.sortBy.indexOf(column);
  if (index === -1) return null;

  return {
    index: index + 1,
    direction: props.sortDesc[index] ? 'desc' : 'asc',
  };
}

function updateSortIndicators() {
  const headers = document.querySelectorAll('.improved-table th');

  headers.forEach((header, index) => {
    if (index <= 1) return;

    const headerIndex = index - 2;
    const headerData = visibleHeadersWithIndex.value[headerIndex + 1];

    if (!headerData) return;

    const column = headerData.value_path || headerData.sortColumn || headerData.value;
    const sortable = headerData.sortable;

    if (!column || !sortable) {
      header.querySelectorAll('.sort-indicator, .sort-hint').forEach(el => el.remove());
      header.classList.remove('sortable-header', 'active-sort', 'inactive-sort');
      return;
    }

    header.querySelectorAll('.sort-indicator, .sort-hint').forEach(el => el.remove());

    const sortOrder = getSortOrder(column);

    if (sortOrder) {
      const indicator = document.createElement('span');
      indicator.className = 'sort-indicator';
      indicator.textContent = sortOrder.direction === 'asc' ? '↓' : '↑';

      if (props.sortBy.length > 1) {
        indicator.textContent += ` ${sortOrder.index}`;
      }

      header.appendChild(indicator);
      header.classList.add('active-sort');
      header.classList.remove('inactive-sort');
    } else {
      header.classList.remove('active-sort');
      header.classList.add('inactive-sort');

      const hint = document.createElement('span');
      hint.className = 'sort-hint';
      hint.textContent = '↕';
      header.appendChild(hint);
    }
  });
}

function setupSortingHandlers() {
  const headers = document.querySelectorAll('.improved-table th');

  headers.forEach((header, index) => {
    if (index <= 1) return;

    const headerIndex = index - 2;
    const headerData = visibleHeadersWithIndex.value[headerIndex + 1];

    if (!headerData) return;

    const column = headerData.sortColumn || headerData.value;
    const sortable = headerData.sortable;

    if (!sortable) {
      header.classList.remove('sortable-header', 'active-sort', 'inactive-sort');
      header.querySelectorAll('.sort-indicator, .sort-hint').forEach(el => el.remove());
      return;
    }

    header.classList.add('sortable-header');

    const newHeader = header.cloneNode(true);
    header.parentNode?.replaceChild(newHeader, header);

    newHeader.addEventListener('click', event => {
      if (props.isEditMode || props.shouldShowSkeleton || !sortable) {
        return;
      }

      const columnIndex = props.sortBy.indexOf(column);

      if (columnIndex === -1) {
        emit('update:sort', { column, desc: false });
      } else if (!props.sortDesc[columnIndex]) {
        emit('update:sort', { column, desc: true });
      } else {
        emit('update:sort', { column: null, desc: false });
      }
    });
  });
}

function initializeSorting() {
  setupSortingHandlers();
  updateSortIndicators();
}

function reinitializeSorting() {
  nextTick(() => {
    setupSortingHandlers();
    updateSortIndicators();
  });
}

watch(
    () => [props.sortBy, props.sortDesc],
    () => {
      nextTick(() => {
        updateSortIndicators();
      });
    },
    { deep: true }
);

watch(
    () => props.headers,
    () => {
      nextTick(() => {
        reinitializeSorting();
      });
    },
    { deep: true }
);

watch(
    () => props.isEditMode,
    () => {
      nextTick(() => {
        reinitializeSorting();
      });
    }
);

onMounted(() => {
  setTimeout(() => {
    initializeSorting();
  }, 200);
});

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});

defineExpose({
  visibleHeadersWithIndex,
  reinitializeSorting,
});
</script>