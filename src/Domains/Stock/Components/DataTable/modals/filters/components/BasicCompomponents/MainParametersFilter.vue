<template>
  <div class="filter-group">
    <div class="filter-group-title">Основные параметры</div>
    <v-select
      v-model="filters.status"
      :items="getFilteredItems('status', store.statusItems || [])"
      label="Статус"
      multiple
      chips
      deletable-chips
      clearable
      item-title="text"
      item-value="value"
      density="comfortable"
      class="mb-2"
      hide-details
      @input="value => handleFilterUpdate('status', value)"
      @click:clear="() => handleClearFilter('status')"
    >
      <template v-slot:prepend-item>
        <SelectSearchField filter-name="status" />
      </template>
    </v-select>
    <v-select
      v-model="filters.liquidity"
      :items="getFilteredItems('liquidity', store.liquidityItems || [])"
      label="Ликвидность"
      multiple
      chips
      deletable-chips
      clearable
      density="comfortable"
      item-title="text"
      item-value="value"
      hide-details
      class="mb-2"
      @input="value => handleFilterUpdate('liquidity', value)"
      @click:clear="() => handleClearFilter('liquidity')"
    >
      <template v-slot:prepend-item>
        <SelectSearchField filter-name="liquidity" />
      </template>
    </v-select>
    <v-select
      v-model="filters.approved_for_sale"
      :items="approvedForSaleItems"
      label="Допуск к реализации"
      clearable
      deletable-chips
      density="comfortable"
      hide-details
      class="mb-2"
      item-title="text"
      item-value="value"
      @input="value => handleFilterUpdate('approved_for_sale', value)"
      @click:clear="() => handleClearFilter('approved_for_sale')"
    />
    <v-select
      v-if="isTagsEnabled"
      v-model="filters.includeTags"
      :items="availableIncludeTags"
      label="Включить теги"
      multiple
      chips
      deletable-chips
      clearable
      density="comfortable"
      item-title="text"
      item-value="value"
      hide-details
      class="mb-2"
      :loading="isTagsLoading"
      :no-data-text="includeTagsNoDataText"
      @input="value => handleFilterUpdate('includeTags', value)"
      @click:clear="() => handleClearFilter('includeTags')"
    >
      <template v-slot:prepend-item>
        <SelectSearchField filter-name="includeTags" />
      </template>
    </v-select>
    <v-select
      v-if="isTagsEnabled"
      v-model="filters.excludeTags"
      :items="availableExcludeTags"
      label="Исключить теги"
      multiple
      chips
      deletable-chips
      clearable
      density="comfortable"
      item-title="text"
      item-value="value"
      hide-details
      class="mb-2"
      :loading="isTagsLoading"
      :no-data-text="excludeTagsNoDataText"
      @input="value => handleFilterUpdate('excludeTags', value)"
      @click:clear="() => handleClearFilter('excludeTags')"
    >
      <template v-slot:prepend-item>
        <SelectSearchField filter-name="excludeTags" />
      </template>
    </v-select>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue';
import { useVehicleFiltersStore } from '@/Domains/Stock/Stores/vehicleFiltersStore';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';
import TagsService from '@/Domains/Stock/API/TagsService';

interface TagItem {
  value: string;
  text: string;
}

const props = defineProps({
  filters: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:filter', 'clear-filter']);

const store = useVehicleFiltersStore();
const searchService = inject('searchService');
const searchValues = inject('searchValues');

const availableTags = ref<TagItem[]>([]);
const isTagsLoading = ref(false);

const isTagsEnabled = computed(() => {
  return window.SERVICE_ENVS?.FEATURES?.TAGS_COLUMN === true;
});

const approvedForSaleItems = [
  { text: 'Да', value: 'true' },
  { text: 'Нет', value: 'false' },
  { text: 'Не указано', value: 'unknown' },
];

const availableIncludeTags = computed(() => {
  const excludedValues = props.filters.excludeTags || [];
  const filteredTags = availableTags.value.filter(tag => !excludedValues.includes(tag.value));

  return getFilteredItems('includeTags', filteredTags);
});

const availableExcludeTags = computed(() => {
  const includedValues = props.filters.includeTags || [];
  const filteredTags = availableTags.value.filter(tag => !includedValues.includes(tag.value));

  return getFilteredItems('excludeTags', filteredTags);
});

const includeTagsNoDataText = computed(() => {
  const excludedCount = props.filters.excludeTags?.length || 0;
  const totalTags = availableTags.value.length;

  if (excludedCount === totalTags && totalTags > 0) {
    return 'Нет доступных тегов';
  }
  return 'Нет данных';
});

const excludeTagsNoDataText = computed(() => {
  const includedCount = props.filters.includeTags?.length || 0;
  const totalTags = availableTags.value.length;

  if (includedCount === totalTags && totalTags > 0) {
    return 'Нет доступных тегов';
  }
  return 'Нет данных';
});

const loadAvailableTags = async () => {
  if (!isTagsEnabled.value) return;

  try {
    isTagsLoading.value = true;
    const tags = await TagsService.fetchAvailableTags();

    availableTags.value = Array.isArray(tags)
      ? tags.map((tag: any) => ({
          text: tag.name,
          value: tag.value,
        }))
      : [];
  } catch (error) {
    console.error('Ошибка загрузки тегов:', error);
    availableTags.value = [];
    Я;
  } finally {
    isTagsLoading.value = false;
  }
};

const getFilteredItems = (filterName, items) => {
  const searchQuery = searchValues[filterName]?.toLowerCase() || '';

  if (!searchQuery) return items;

  return items.filter(item => {
    const itemText = (item.text || '').toLowerCase();
    return itemText.includes(searchQuery);
  });
};

const handleFilterUpdate = (filterType: string, value: any) => {
  props.filters[filterType] = value;
  emit('update:filter', filterType, value);
};

const handleClearFilter = (filterType: string) => {
  searchService.clearSearch(filterType);
  emit('clear-filter', filterType);
};

onMounted(() => {
  loadAvailableTags();
});
</script>
