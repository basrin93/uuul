<template>
  <div class="chips-container">
    <div class="chips">
      <div class="chip-group">
        <v-chip class="group-chip" variant="outlined" color="primary" @click="resetScroll">
          <v-icon class="mr-1" size="small">mdi-arrow-left</v-icon>
        </v-chip>
      </div>

      <div v-for="group in availableGroups" :key="group.name" class="chip-group">
        <v-chip
          class="group-chip"
          :variant="activeGroup === group.name ? 'elevated' : 'outlined'"
          :class="{ 'active-chip': activeGroup === group.name }"
          color="primary"
          @click="scrollToGroup(group)"
        >
          {{ group.label }}
          <v-icon v-if="activeGroup === group.name" class="ml-1" size="small">
            mdi-check-circle
          </v-icon>
        </v-chip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick, onMounted } from 'vue';
import type { Header } from '@/types';

interface Props {
  headers: Header[];
}

interface ColumnGroup {
  name: string;
  label: string;
  columns: string[];
}

const props = defineProps<Props>();
const activeGroup = ref<string | null>(null);
const tableWrapper = ref<Element | null>(null);

const columnGroups: ColumnGroup[] = [
  {
    name: 'cost',
    label: 'Стоимость',
    columns: ['valuation_details.valuation_date', 'valuation', 'market_bottom', 'price'],
  },
  {
    name: 'address',
    label: 'Адрес',
    columns: ['parking.region', 'parking.address'],
  },
  {
    name: 'responsible',
    label: 'Ответственный',
    columns: ['responsible.employee_display'],
  },
  {
    name: 'ads',
    label: 'Объявления',
    columns: [
      'classifiedsAds.alfa',
      'classifiedsAds.avito',
      'classifiedsAds.autoru',
      'classifiedsAds.tg',
      'classifiedsAds.drom',
    ],
  },
  {
    name: 'characteristics',
    label: 'Эксплуатационные хар-ки',
    columns: [
      'owners_count',
      'mileage',
      'condition_status',
      'engine_hours',
      'keys_count',
      'restrictions',
      'color',
    ],
  },
];

const visibleHeadersMap = computed(() => {
  const map = new Map();
  props.headers.forEach(header => {
    if (header.visible) {
      map.set(header.value, header);
    }
  });
  return map;
});

const availableGroups = computed(() => {
  return columnGroups.filter(group => {
    return group.columns.some(columnValue => visibleHeadersMap.value.has(columnValue));
  });
});

const resetScroll = () => {
  activeGroup.value = null;
  tableWrapper.value?.scrollTo({ left: 0, behavior: 'smooth' });
};

const scrollToGroup = async (group: ColumnGroup) => {
  activeGroup.value = group.name;
  await nextTick();

  if (!tableWrapper.value) {
    tableWrapper.value = document.querySelector('.v-data-table__wrapper');
    if (!tableWrapper.value) return;
  }

  const groupHeaders = group.columns
    .map(columnValue => visibleHeadersMap.value.get(columnValue))
    .filter(Boolean);

  if (groupHeaders.length === 0) return;

  const headerElements = new Map();
  document.querySelectorAll('th[role="columnheader"] span').forEach(headerSpan => {
    const headerText = headerSpan.textContent?.trim();
    if (headerText) {
      headerElements.set(headerText, headerSpan.closest('th'));
    }
  });

  const firstHeaderElement = headerElements.get(groupHeaders[0].text);
  const lastHeaderElement = headerElements.get(groupHeaders[groupHeaders.length - 1].text);

  if (!firstHeaderElement || !lastHeaderElement) return;

  const firstHeaderRect = firstHeaderElement.getBoundingClientRect();
  const lastHeaderRect = lastHeaderElement.getBoundingClientRect();
  const tableRect = tableWrapper.value.getBoundingClientRect();

  const isEditMode = !!document.querySelector('.table-edit-mode');
  let stickyWidth = isEditMode ? 40 : 0;

  const indexColumn = document.querySelector('th:nth-child(2)');
  const contractColumn = document.querySelector('th:nth-child(3)');
  stickyWidth += (indexColumn?.offsetWidth || 68) + (contractColumn?.offsetWidth || 0);

  const groupWidth = lastHeaderRect.right - firstHeaderRect.left;
  const tableVisibleWidth = tableRect.width - stickyWidth;

  const targetPosition =
    groupWidth <= tableVisibleWidth
      ? firstHeaderRect.left - tableRect.left + tableWrapper.value.scrollLeft - stickyWidth
      : (firstHeaderRect.left + lastHeaderRect.right) / 2 -
        tableRect.left +
        tableWrapper.value.scrollLeft -
        tableVisibleWidth / 2 -
        stickyWidth;

  tableWrapper.value.scrollTo({
    left: Math.max(0, targetPosition),
    behavior: 'smooth',
  });
};

onMounted(() => {
  tableWrapper.value = document.querySelector('.v-data-table__wrapper');
});
</script>

<style scoped lang="sass">
.chips-container
  display: flex
  padding-left: 16px

.chips
  display: flex
  flex-wrap: wrap
  min-width: 0
  gap: 8px

.chip-group
  display: flex

.group-chip, .reset-chip
  margin: 0

:deep(.v-chip)
  margin: 0
  border: 2px solid transparent

  &.active-chip
    background-color: $alfa_primary-blue
    color: white
    border: 2px solid $alfa_primary-blue
    font-weight: 600

  .v-chip__content
    font-weight: 500
    font-size: 13px
</style>
