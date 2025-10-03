<template>
  <div class="search-bar">
    <v-list-item>
      <v-text-field
        v-model="localSearchValue"
        label="Поиск..."
        density="compact"
        hide-details
        single-line
        clearable
        prepend-inner-icon="mdi-magnify"
        @focus="onFocus"
        @blur="onBlur"
      ></v-text-field>
    </v-list-item>
    <v-divider class="mt-2"></v-divider>
  </div>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue';

const props = defineProps({
  filterName: {
    type: String,
    required: true,
  },
});

const searchService = inject('searchService');
const searchValues = inject('searchValues');

const localSearchValue = ref('');

watch(
  localSearchValue,
  newValue => {
    if (searchValues && props.filterName) {
      searchValues[props.filterName] = newValue;
    }
  },
  { immediate: true }
);

watch(
  () => searchValues?.[props.filterName],
  newValue => {
    if (newValue !== localSearchValue.value) {
      localSearchValue.value = newValue || '';
    }
  },
  { immediate: true }
);

function onFocus() {
  localSearchValue.value = '';
  if (searchValues && props.filterName) {
    searchValues[props.filterName] = '';
  }
}

function onBlur() {
  localSearchValue.value = '';
  if (searchValues && props.filterName) {
    searchValues[props.filterName] = '';
  }
}
</script>

<style scoped>
.search-bar {
  position: sticky;
  top: 0;
  z-index: 200;
  background: #fff;
}
</style>
