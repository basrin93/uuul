<template>
  <v-dialog v-model="internalDialogState" max-width="900px" persistent>
    <v-card class="settings-dialog">
      <v-card-title class="d-flex align-center py-3 px-4">
        <v-icon class="mr-3">mdi-view-column-outline</v-icon>
        Настройка колонок таблицы
        <v-spacer></v-spacer>
        <v-btn icon @click="cancelChanges">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-divider></v-divider>

      <v-card-text class="pa-0">
        <v-row no-gutters class="settings-layout">
          <v-col cols="12" md="5" class="panel panel-left">
            <div class="panel-header">
              <span class="font-weight-medium">Все колонки</span>
              <v-chip small color="grey lighten-1" dark class="ml-2">
                {{ filteredAllColumns.length }}
              </v-chip>
            </div>
            <v-text-field
                v-model="searchQuery"
                placeholder="Найти колонку..."
                outlined
                dense
                hide-details
                clearable
                class="ma-3"
                prepend-inner-icon="mdi-magnify"
            ></v-text-field>
            <v-virtual-scroll
                :items="groupedAllColumns"
                :item-height="40"
                height="400"
                class="column-list"
            >
              <template v-slot:default="{ item }">
                <template v-if="item.isHeader">
                  <v-subheader class="group-header">{{ item.group }}</v-subheader>
                </template>
                <v-list-item v-else dense class="list-item pr-2">
                  <v-icon v-if="item.required" class="mr-3" color="grey lighten-1">mdi-lock-outline</v-icon>
                  <v-list-item-content>
                    <v-list-item-title class="text-body-2">{{ item.text }}</v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action class="my-0">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            v-if="!item.required"
                            icon
                            small
                            @click="removeColumn(item)"
                            v-bind="attrs"
                            v-on="on"
                            :disabled="!item.visible"
                        >
                          <v-icon :color="!item.visible ? 'grey' : 'error'">
                            mdi-minus-circle-outline
                          </v-icon>
                        </v-btn>
                      </template>
                      <span>{{ !item.visible ? 'Уже убрана' : 'Убрать' }}</span>
                    </v-tooltip>
                  </v-list-item-action>
                </v-list-item>
              </template>
            </v-virtual-scroll>
          </v-col>

          <v-col cols="12" md="2" class="panel-actions">
            <v-btn text block @click="removeAll" class="my-1">
              Убрать все
              <v-icon right>mdi-chevron-double-right</v-icon>
            </v-btn>
            <v-btn text block @click="addAll" class="my-1">
              <v-icon left>mdi-chevron-double-left</v-icon>
              Вернуть все
            </v-btn>
          </v-col>

          <v-col cols="12" md="5" class="panel panel-right">
            <div class="panel-header">
              <span class="font-weight-medium">Убранные колонки</span>
              <v-chip small color="error" class="ml-2">
                {{ hiddenColumns.length }}
              </v-chip>
            </div>
            <v-virtual-scroll
                :items="hiddenColumns"
                :item-height="40"
                height="452"
                class="column-list"
            >
              <template v-slot:default="{ item }">
                <v-list-item dense class="list-item pr-2">
                  <v-list-item-content>
                    <v-list-item-title class="text-body-2">{{ item.text }}</v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action class="my-0">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on, attrs }">
                        <v-btn icon small @click="addColumn(item)" v-bind="attrs" v-on="on">
                          <v-icon color="primary">mdi-plus-circle-outline</v-icon>
                        </v-btn>
                      </template>
                      <span>Вернуть</span>
                    </v-tooltip>
                  </v-list-item-action>
                </v-list-item>
              </template>
            </v-virtual-scroll>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions class="py-3 px-4">
        <v-btn text @click="resetToDefault" color="error">
          <v-icon left>mdi-restore</v-icon>
          Сбросить по умолчанию
        </v-btn>
        <v-spacer></v-spacer>
        <v-btn text @click="cancelChanges" class="mr-2"> Отмена </v-btn>
        <v-btn color="primary" elevation="0" @click="applyChanges">
          <v-icon left>mdi-check</v-icon>
          Применить
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, nextTick } from 'vue';
import { Header } from '@/types';
import { localStorageUtils } from '@/utils/modal/settingsStorage';

const props = defineProps<{
  headers: Header[];
  isDialogOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:isDialogOpen', value: boolean): void;
  (e: 'applySettings', headers: Header[]): void;
  (e: 'settingsApplied'): void;
}>();

const localHeaders = ref<Header[]>([]);
const defaultHeaders = ref<Header[]>([]);
const searchQuery = ref('');

onMounted(() => {
  defaultHeaders.value = JSON.parse(JSON.stringify(props.headers));
  const storedHeaders = localStorageUtils.applyStoredSettings(props.headers);
  localHeaders.value = storedHeaders;
  emit('applySettings', storedHeaders);
});

watch(
    () => props.headers,
    newHeaders => {
      const storedHeaders = localStorageUtils.applyStoredSettings(newHeaders);
      localHeaders.value = JSON.parse(JSON.stringify(storedHeaders));
    }
);

const internalDialogState = computed<boolean>({
  get: () => props.isDialogOpen,
  set: (value: boolean) => emit('update:isDialogOpen', value),
});

const filteredAllColumns = computed(() => {
  const lowerCaseQuery = searchQuery.value?.toLowerCase() || '';
  return localHeaders.value.filter(h =>
      h.text.toLowerCase().includes(lowerCaseQuery)
  );
});

const groupedAllColumns = computed(() => {
  const groups: Record<string, Header[]> = {};
  filteredAllColumns.value.forEach(item => {
    const groupName = item.group || 'Основное';
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(item);
  });

  const result: (Header | { isHeader: true; group: string })[] = [];
  Object.keys(groups).sort().forEach(group => {
    result.push({ isHeader: true, group });
    result.push(...groups[group]);
  });
  return result;
});

const hiddenColumns = computed<Header[]>(() => {
  return localHeaders.value.filter(h => !h.visible);
});

function addColumn(header: Header) {
  const target = localHeaders.value.find(h => h.value === header.value);
  if (target) {
    target.visible = true;
  }
}

function removeColumn(header: Header) {
  if (header.required) return;
  const target = localHeaders.value.find(h => h.value === header.value);
  if (target) {
    target.visible = false;
  }
}

function addAll() {
  hiddenColumns.value.forEach(addColumn);
}

function removeAll() {
  localHeaders.value.forEach(col => {
    if (!col.required) {
      col.visible = false;
    }
  });
}

async function applyChanges() {
  localStorageUtils.saveColumnsSettings(localHeaders.value);
  emit('applySettings', localHeaders.value);

  emit('update:isDialogOpen', false);

  await nextTick();

  emit('settingsApplied');
}

function cancelChanges() {
  const storedHeaders = localStorageUtils.applyStoredSettings(props.headers);
  localHeaders.value = JSON.parse(JSON.stringify(storedHeaders));
  emit('update:isDialogOpen', false);
}

async function resetToDefault() {
  localHeaders.value = JSON.parse(JSON.stringify(defaultHeaders.value));
  localStorageUtils.saveColumnsSettings(defaultHeaders.value);

  emit('applySettings', defaultHeaders.value);

  emit('update:isDialogOpen', false);

  await nextTick();

  emit('settingsApplied');
}
</script>

<style scoped lang="sass">
.settings-dialog
  overflow: hidden

.settings-layout
  min-height: 550px

.panel
  display: flex
  flex-direction: column
  height: 100%

.panel-left
  border-right: 1px solid #E0E0E0

.panel-header
  padding: 12px 16px
  border-bottom: 1px solid #E0E0E0
  display: flex
  align-items: center

.column-list
  flex-grow: 1

.list-item
  border-bottom: 1px solid #F5F5F5
  transition: background-color 0.2s ease
  padding-left: 16px

  &:hover
    background-color: #F5F5F5

.panel-actions
  display: flex
  flex-direction: column
  justify-content: center
  align-items: center
  padding: 16px
  background-color: #F5F5F5

  .v-btn
    color: #757575
    font-size: 12px

.group-header
  background-color: #f7f7f7
  font-size: 0.8rem
  font-weight: 500
  color: #555
  padding-left: 16px
  line-height: 2.5rem
</style>