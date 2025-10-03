<template>
  <v-col :class="['controls-wrapper', { collapsed: isCollapsed }]" cols="auto">
    <div class="collapse-button-wrapper">
      <v-btn icon variant="text" size="small" @click="$emit('toggle-panel')" class="collapse-btn">
        <v-icon size="20">
          {{ isCollapsed ? 'mdi-chevron-right' : 'mdi-chevron-left' }}
        </v-icon>
      </v-btn>
    </div>

    <ProfileCard
      :image="characteristicsStore.profileInfo.image"
      :title="characteristicsStore.profileInfo.title"
      :lot="characteristicsStore.profileInfo.lot"
      :price="characteristicsStore.profileInfo.price"
      :realization_price="characteristicsStore.profileInfo.realization_price"
      :vin="characteristicsStore.profileInfo.vin"
      :gos_number="characteristicsStore.profileInfo.gos_number"
      :location="characteristicsStore.profileInfo.location"
      :state="characteristicsStore.profileInfo.state"
      :state-code="characteristicsStore.profileInfo.stateCode"
      :state-message="characteristicsStore.profileInfo.stateMessage"
      :is-collapsed="isCollapsed"
    />

    <SidebarTabs
      :value="activeTab"
      @input="$emit('update:active-tab', $event)"
      :tabs="tabs"
      :is-collapsed="isCollapsed"
    />
  </v-col>
</template>

<script setup lang="ts">
import { getCurrentInstance, onMounted, onUnmounted } from 'vue';
import ProfileCard from '@/Domains/StockDetails/Components/ProfileCard.vue';
import SidebarTabs from '@/Domains/StockDetails/Components/Sidebar/SidebarTabs.vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';

const characteristicsStore = useCharacteristicsStore();
const { proxy } = getCurrentInstance();
const route = proxy.$route;

interface Props {
  isCollapsed: boolean;
  itemInfo?: Record<string, any>;
  activeTab: number;
  tabs: Array<any>;
}

defineProps<Props>();
defineEmits(['toggle-panel', 'update:active-tab']);

onMounted(async () => {
  const uid = CommonUtils.getPropertyUid(null);
  const status = route.query.status as string;

  console.log('📋 Параметры загрузки:', { uid, status });

  if (uid) {
    console.log('⏳ Загружаем состояние объекта...');

    try {
      await characteristicsStore.loadPropertyState(uid, status);
    } catch (error) {
      console.error('❌ Ошибка загрузки:', error);
    }
  } else {
    console.error('❌ UID не найден!');
  }
});

onUnmounted(() => {
  console.log('🧹 Sidebar unmounted, очищаем состояние');
  characteristicsStore.resetState();
});
</script>

<style lang="sass" scoped>
.controls-wrapper
  background-color: $alfa_friendly_white
  border-right: 1px solid $alfa_friendly_grey
  min-height: $content-height
  max-height: $content-height
  width: $panel-width
  transition: width 0.2s ease
  @include flex-col
  overflow: hidden

  &.collapsed
    width: $panel-collapsed-width

.collapse-button-wrapper
  @include flex(row, flex-end, center)
  padding: 12px
  border-bottom: 1px solid $alfa_friendly_grey
  background-color: $alfa_friendly_background_light
  height: 48px

  .collapse-btn
    margin: 0
    transition: transform 0.2s ease

    &:hover
      background-color: rgba($alfa_friendly_background_hard, 0.04)

@media (max-width: 960px)
  .controls-wrapper
    position: fixed
    z-index: 100
    height: 100vh
    left: 0
    top: 0

    &.collapsed
      transform: translateX(-100%)
</style>
