<template>
  <component :is="AdvertisementComponent" v-if="canViewClassifieds">
    <v-card class="publication-status" elevation="2">
      <PropertyEditorToolbar
          v-if="canViewClassifieds"
          :is-editing="isEditing"
          :is-saving="isSaving"
          :can-edit="canEditClassifieds"
          @edit="startEditing"
          @save="saveForm"
          @cancel="cancelEditing"
      />

      <v-card-title class="d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <h2 class="text-h6 font-weight-medium">Статус публикации объявления</h2>
          <v-chip class="ml-4" color="success" size="small"
          >{{ publishedCount }} опубликовано</v-chip
          >
        </div>
        <v-btn variant="text" icon size="small" @click="refreshStatuses">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text>
        <div class="platforms-grid">
          <div
              v-for="(item, i) in classifiedAds"
              :key="i"
              class="platform-item"
              :class="getStatusClass(item.status.code)"
          >
            <div class="platform-main">
              <div class="platform-info">
                <div class="platform-logo">
                  <img
                      :src="getPlatformLogo(item.classified.value)"
                      :alt="item.classified.value"
                      class="logo-image"
                  />
                </div>
                <div>
                  <div class="platform-name">{{ item.classified.value }}</div>
                  <div class="platform-status">
                    <v-icon size="14" :color="getIconColor(item.status.code)">
                      {{ getIconName(item.status.code) }}
                    </v-icon>
                    <span class="ml-1">{{ item.status.value }}</span>
                  </div>
                </div>
              </div>

              <div class="platform-actions">
                <v-btn
                    v-if="item.link && !isEditing && canFollowClassifiedsLink"
                    :href="item.link"
                    target="_blank"
                    variant="text"
                    size="small"
                    icon
                >
                  <v-icon>mdi-open-in-new</v-icon>
                </v-btn>
                <v-btn
                    v-else-if="item.link && !isEditing && !canFollowClassifiedsLink"
                    variant="text"
                    size="small"
                    icon
                    disabled
                >
                  <v-icon>mdi-lock</v-icon>
                </v-btn>
              </div>
            </div>

            <div v-if="isEditing && item.editable && canEditClassifieds" class="platform-edit">
              <v-text-field
                  v-model="item.link"
                  label="Ссылка"
                  density="comfortable"
                  variant="outlined"
                  type="url"
                  :rules="[v => ValidatorsService.getIsUrlValidAndRetutnError(v)]"
                  prepend-inner-icon="mdi-link"
              />
            </div>
          </div>
        </div>
      </v-card-text>
    </v-card>
    <v-snackbar v-model="showErrorSnackbar" color="error" timeout="5000">
      {{ errorMessage }}
    </v-snackbar>
  </component>

  <AccessRestrictedBanner
      v-else
      title="Доступ к объявлениям ограничен"
      message="У вас нет прав для просмотра объявлений. Обратитесь к руководителю для получения доступа."
  />
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref } from 'vue';
import AdvertisementService from '@/Domains/StockDetails/API/AdvertisementTab/AdvertisementService';
import ValidatorsService from '@/Domains/StockDetails/Utils/ValidatorsService';
import type { ClassifiedAd } from '@/types';
import PropertyEditorToolbar from '@/components/ui/PropertyEditorToolbar.vue';
import AccessRestrictedBanner from '@/components/ui/banners/AccessRestricted.vue';
import { useFeatures } from '@/composables/useFeatures';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { PLATFORM_LOGOS, DEFAULT_PLATFORM_LOGO } from '@/constants/platformLogos';
import type { PlatformName } from '@/constants/platformLogos';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';

const { can } = usePermissions();

const canViewClassifieds = computed(() => can('card_sp:classifieds:view'));
const canEditClassifieds = computed(() => can('card_sp:classifieds:edit'));
const canFollowClassifiedsLink = computed(() => can('card_sp:classifieds:view'));

const isEditing = ref(false);
const isSaving = ref(false);
const errorMessage = ref('Произошла ошибка при изменении объявлений');
const showErrorSnackbar = ref(false);

const RealAdvertisementComponent = defineComponent({
  setup(_, { slots }) {
    return () => h('div', { class: 'advertisement-real-component' }, slots.default?.());
  },
});

const { getComponentOrBanner } = useFeatures();
const AdvertisementComponent = getComponentOrBanner('ADVERTISEMENT', RealAdvertisementComponent);

const classifiedAds = ref<ClassifiedAd[]>([]);

const getClassifiedAds = async () => {
  if (!canViewClassifieds.value) return;

  const itemUid = CommonUtils.getPropertyUid(null);
  classifiedAds.value = await AdvertisementService.getClassifiedAds(itemUid);
};

onMounted(() => {
  if (canViewClassifieds.value) {
    getClassifiedAds();
  }
});

const showError = (message: string) => {
  errorMessage.value = message;
  showErrorSnackbar.value = true;
};

const publishedCount = computed(
    () => classifiedAds.value.filter(item => item.status.code?.toLowerCase() === 'published').length
);

const getPlatformLogo = (platform: string): string => {
  return PLATFORM_LOGOS[platform as PlatformName] || DEFAULT_PLATFORM_LOGO;
};

const getStatusClass = (status: string): string => {
  switch (status?.toLowerCase()) {
    case 'published':
      return 'status-published';
    case 'publicationprocess':
    case 'moderation':
      return 'status-pending';
    case 'rejected':
    case 'expired':
    case 'blocked':
      return 'status-error';
    default:
      return '';
  }
};

const getIconName = (status: string): string => {
  switch (status?.toLowerCase()) {
    case 'published':
      return 'mdi-check-circle';
    case 'publicationprocess':
    case 'moderation':
      return 'mdi-clock-outline';
    case 'rejected':
    case 'expired':
    case 'blocked':
      return 'mdi-alert-circle';
    default:
      return 'mdi-information';
  }
};

const getIconColor = (status: string): string => {
  switch (status?.toLowerCase()) {
    case 'published':
      return 'success';
    case 'publicationprocess':
    case 'moderation':
      return 'warning';
    case 'rejected':
    case 'expired':
    case 'blocked':
      return 'error';
    default:
      return 'grey';
  }
};

const refreshStatuses = async () => {
  if (canViewClassifieds.value) {
    await getClassifiedAds();
  }
};

const startEditing = () => {
  if (canEditClassifieds.value) {
    isEditing.value = true;
  }
};

const saveForm = async () => {
  if (!canEditClassifieds.value) return;

  try {
    isSaving.value = true;
    const itemUid = CommonUtils.getPropertyUid(null);
    await AdvertisementService.save(classifiedAds.value, itemUid);
    isEditing.value = false;
    getClassifiedAds();
  } catch (error) {
    console.error('Ошибка при сохранении:', error);
    showError(error.message);
  } finally {
    isSaving.value = false;
  }
};

const cancelEditing = () => {
  isEditing.value = false;
  getClassifiedAds();
};
</script>

<style scoped lang="sass">
.publication-status
  border-radius: 8px


.platforms-grid
  display: grid
  gap: 12px
  height: calc(75vh - 272px)
  overflow-y: auto
  @include thin-scrollbar

.platform-item
  border: 1px solid #e0e0e0
  border-radius: 8px
  padding: 16px
  transition: all 0.2s ease

  &.status-published
    border-left: 4px solid #4CAF50

  &.status-pending
    border-left: 4px solid #FF9800

  &.status-error
    border-left: 4px solid #f44336

.platform-main
  display: flex
  justify-content: space-between
  align-items: center

.platform-info
  display: flex
  align-items: center
  gap: 12px

.platform-logo
  width: 24px
  height: 24px
  display: flex
  align-items: center
  justify-content: center

  .logo-image
    max-width: 100%
    max-height: 100%
    object-fit: contain

.platform-name
  font-weight: 500
  margin-bottom: 4px

.platform-status
  display: flex
  align-items: center
  font-size: 14px
  color: #666

.platform-edit
  margin-top: 16px
  padding-top: 16px
  border-top: 1px solid #e0e0e0
</style>