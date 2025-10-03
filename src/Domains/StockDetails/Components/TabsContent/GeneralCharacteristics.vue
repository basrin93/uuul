<template>
  <v-card class="characteristics-panel" elevation="0">
    <v-overlay :value="isLoading" opacity="0" absolute>
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </v-overlay>

    <div class="mt-3">
      <TabsPanel
        v-model="store.activeTab"
        :tabs="filteredTabs"
        :loading="store.isLoading"
        saveTabId="characteristics-panel"
      >
        <template #[`panel-0`]="{ tab }">
          <keep-alive>
            <CharacteristicsComponent
              :characteristics="characteristicsItems"
              :is-editing="store.getIsEditing"
              @validate-field="store.validateField"
              @data-updated="handleDataUpdated"
            />
          </keep-alive>
        </template>

        <template #[`panel-1`]="{ tab }">
          <keep-alive>
            <OptionsComponent :options="optionsStore.options" @update:option="handleOptionUpdate" />
          </keep-alive>
        </template>

        <template #[`panel-2`]="{ tab }">
          <keep-alive>
            <LeasingAgreementsTab :item-uid="getPropertyUidFromUrl()" />
          </keep-alive>
        </template>

        <template #[`panel-3`]="{ tab }">
          <keep-alive>
            <CommentTab />
          </keep-alive>
        </template>
      </TabsPanel>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, ref, watch } from 'vue';
import TabsPanel from '@/components/ui/tabs/TabsPanel.vue';
import CharacteristicsComponent from '@/Domains/StockDetails/Components/OwnCharacteristicsTab/Main/CharacteristicsComponent.vue';
import OptionsComponent from '@/Domains/StockDetails/Components/OwnCharacteristicsTab/OptionsTab/OptionsComponent.vue';
import LeasingAgreementsTab from '@/Domains/StockDetails/Components/OwnCharacteristicsTab/LeasingTab/LeasingArgreementTab.vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { useOptionsStore } from '@/Domains/StockDetails/Stores/options';
import { usePropertyDetailStore } from '@/Domains/StockDetails/Stores/PropertyDetailStore';
import { transformPropertyToCharacteristics } from '@/Domains/StockDetails/Composables/OwnCharacteristics/characteristics-transformer';
import { CategoryOption } from '@/types';
import CommentTab from '@/Domains/StockDetails/Components/Comment/CommentTab.vue';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';

const store = useCharacteristicsStore();
const propertyDetailStore = usePropertyDetailStore();
const optionsStore = useOptionsStore();
const { proxy } = getCurrentInstance();
const route = proxy.$route;
const isLoading = ref(false);

// Фича тоггл для функций комплектации
const isEquipmentFeaturesEnabled = computed(() => {
  return window.SERVICE_ENVS?.FEATURES?.EQUIPMENT_FEATURES === true;
});

// Фильтруем табы в зависимости от фича тоггла
const filteredTabs = computed(() => {
  const allTabs = store.transformedTabs;
  if (!isEquipmentFeaturesEnabled.value) {
    return allTabs;
  }
  return allTabs;
});

const characteristicsItems = computed(() => {
  const firstTab = store.characteristics[0];
  return firstTab?.items || [];
});

const handleOptionUpdate = (option: CategoryOption) => {
  optionsStore.updateOption(option);
};

const handleDataUpdated = async () => {
  await loadPropertyDetails();
};

function getPropertyUidFromUrl() {
  return CommonUtils.getPropertyUid(null);
}

function getStatusCodeFromUrl() {
  return (route.query.status as string) || null;
}

const initializeOptionsData = (propertyDetails: any) => {
  const initialOptionsData: any = {
    owners_count: propertyDetails.owners_count,
    mileage: propertyDetails.mileage,
    engine_hours: propertyDetails.engine_hours,
    description: propertyDetails.description || '',
    color: propertyDetails.color,
    condition_status: propertyDetails.condition_status,
    keys_count: propertyDetails.keys_count,
    interior_type: propertyDetails.interior_type,
    wheels: propertyDetails.wheels,
    glasses: propertyDetails.glasses,
    damage: propertyDetails.damage,
  };

  const extractFieldsFromJson = (jsonStr: string | null | undefined, target: any) => {
    if (!jsonStr) return;

    try {
      const parsed = JSON.parse(jsonStr);

      if (parsed && typeof parsed === 'object') {
        // Разворачиваем категории в плоскую структуру
        Object.values(parsed).forEach((category: any) => {
          if (category.options) {
            Object.assign(target, category.options);
          }
        });
      }
    } catch (e) {
      console.error('Ошибка при парсинге JSON:', e, jsonStr);
    }
  };

  if (propertyDetails.details) {
    extractFieldsFromJson(propertyDetails.details, initialOptionsData);
  }

  if (propertyDetails.options) {
    extractFieldsFromJson(propertyDetails.options, initialOptionsData);
  }

  return initialOptionsData;
};

const loadPropertyDetails = async () => {
  try {
    isLoading.value = true;

    const propertyUid = getPropertyUidFromUrl();
    if (!propertyUid) {
      return;
    }

    // Получаем актуальные данные из стора (они уже должны быть обновлены)
    let propertyDetails = propertyDetailStore.currentPropertyDetail;

    // Если данных нет, загружаем их
    if (!propertyDetails || propertyDetailStore.currentUid !== propertyUid) {
      propertyDetails = await propertyDetailStore.fetchPropertyDetail(propertyUid);
    }

    if (!propertyDetails) return;

    const characteristics = transformPropertyToCharacteristics(propertyDetails);
    console.log('characteristics: ', characteristics);
    const initialOptionsData = initializeOptionsData(propertyDetails);
    const statusCodeFromUrl = getStatusCodeFromUrl();

    await store.setCharacteristics(characteristics, {
      title: propertyDetails.equipment?.name || 'Без названия',
      subtitle:
        `${propertyDetails.equipment?.make?.name || ''} ${propertyDetails.equipment?.model?.name || ''}`.trim() ||
        'Без модели',
      status:
        propertyDetails.status || (statusCodeFromUrl ? { code: statusCodeFromUrl } : undefined),
    });

    await optionsStore.loadOptions();
    optionsStore.initializeOptionsValues(initialOptionsData);
  } catch (error) {
    console.error('Ошибка при загрузке данных:', error);
  } finally {
    isLoading.value = false;
  }
};

watch(
  () => store.quickInfo,
  async newQuickInfo => {
    if (newQuickInfo) {
      await loadPropertyDetails();
    }
  },
  { immediate: true }
);

onMounted(async () => {
  const propertyUid = getPropertyUidFromUrl();
  if (propertyUid) {
    await loadPropertyDetails();
  }
});
</script>

<style lang="sass" scoped>
:deep(.v-window)
  height: calc(80vh - 180px)
  overflow: auto
  @include thin-scrollbar
  scrollbar-gutter: stable

  &::-webkit-scrollbar
    background-color: transparent
</style>
