<template>
  <div class="tabs-list" :class="{ collapsed: isCollapsed }">
    <div
      v-for="tab in tabs"
      :key="tab.id"
      @click="updateValue(tab.id)"
      :class="[
        'tab-item',
        { 'tab-item--active': tab.id === value },
        { 'tab-item--collapsed': isCollapsed },
        {},
      ]"
    >
      <template v-if="isCollapsed">
        <v-tooltip right>
          <template #activator="{ on, attrs }">
            <v-icon
              class="tab-icon"
              v-bind="attrs"
              v-on="on"
              :class="{
                'tab-icon--active': tab.id === value,
              }"
              >{{ tab.icon }}</v-icon
            >
          </template>
          {{ tab.name }}
        </v-tooltip>
      </template>
      <template v-else>
        <v-icon class="tab-icon" :class="['mr-2', { 'tab-icon--active': tab.id === value }]">{{
          tab.icon
        }}</v-icon>
        <span class="tab-text">{{ tab.name }}</span>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Tab {
  id: number;
  name: string;
  icon: string;
}

interface Props {
  tabs: Tab[];
  value: number;
  isCollapsed: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'input', value: number): void;
}>();

const updateValue = (newValue: number) => {
  emit('input', newValue);
};

// No initialization needed since Comment tab was removed from main sidebar
</script>

<style lang="sass" scoped>
@import 'styles/sidebar-tabs.sass'
</style>
