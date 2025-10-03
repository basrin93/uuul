<template>
  <InProgress v-if="!isPhotosEnabled" />

  <div v-else-if="canViewPhotos">
    <v-snackbar v-model="showSnackbar" :timeout="3000" color="info" location="top">
      {{ snackbarMessage }}
      <template v-slot:actions>
        <v-btn color="white" variant="text" @click="showSnackbar = false">Закрыть</v-btn>
      </template>
    </v-snackbar>

    <div v-if="isLoading" class="loader-container">
      <v-progress-circular color="primary" indeterminate />
    </div>

    <template v-else>
      <div v-if="hasPhotoSlots" class="property-editor-toolbar mt-3">
        <div class="edit-actions" v-if="isEditing">
          <v-btn
              variant="contained"
              prepend-icon="mdi-check"
              :loading="isSaving"
              class="save-button"
              @click="savePhotos"
              style="color: white !important"
              color="#232B34"
          >Сохранить</v-btn>
          <v-btn
              variant="outlined"
              prepend-icon="mdi-close"
              class="cancel-button"
              @click="cancelEditing"
          >Отмена</v-btn>
        </div>
        <div v-else class="toolbar-controls">
          <v-btn
              variant="outlined"
              :prepend-icon="canEditPhotos ? 'mdi-pencil-outline' : 'mdi-lock'"
              @click="startEditing"
              :disabled="!canEditPhotos"
              :class="{ 'disabled-button': !canEditPhotos }"
          >
            Редактировать
          </v-btn>
        </div>
      </div>

      <PhotoBanner type="no-type" :show="!hasPhotoSlots && !loadError" />
      <PhotoBanner type="error" :error-message="loadError" :show="!!loadError" />

      <div class="photo-tab">
        <v-card v-if="hasPhotoSlots && !loadError" class="mb-4">
          <v-card-title class="text-subtitle-1 font-weight-medium pa-4">
            Обязательные изображения
          </v-card-title>
          <v-card-text class="pa-4 pt-0">
            <div class="photo-slots-grid">
              <PhotoSlot
                  v-for="slot in photoManager.requiredPhotoSlots.value"
                  :key="slot.order"
                  :slot-data="slot"
                  :is-editing="isEditing"
                  :photo="photoManager.getPhotoForSlot(slot.order)"
                  @file-change="handleFileChange($event, slot.order)"
                  @set-main="handleSetMainPhoto(slot.order)"
                  @delete="handleDeletePhoto(slot.order)"
              />
            </div>
          </v-card-text>
        </v-card>

        <v-card
            v-if="hasPhotoSlots && photoManager.additionalPhotoSlots.value.length > 0 && !loadError"
            class="mb-4"
        >
          <v-card-title class="text-subtitle-1 font-weight-medium pa-4">
            Дополнительные изображения
          </v-card-title>
          <v-card-text class="pa-4 pt-0">
            <div class="photo-slots-grid">
              <PhotoSlot
                  v-for="slot in photoManager.additionalPhotoSlots.value"
                  :key="slot.order"
                  :slot-data="slot"
                  :is-editing="isEditing"
                  :photo="photoManager.getPhotoForSlot(slot.order)"
                  @file-change="handleFileChange($event, slot.order)"
                  @set-main="handleSetMainPhoto(slot.order)"
                  @delete="handleDeletePhoto(slot.order)"
              />
            </div>
          </v-card-text>
        </v-card>
      </div>
    </template>
  </div>

  <AccessRestrictedBanner
      v-else
      title="Доступ к фотографиям ограничен"
      message="У вас нет прав для просмотра фотографий. Обратитесь к руководителю для получения доступа."
  />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, getCurrentInstance, onMounted, provide, ref } from 'vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { PhotoManager } from '@/Domains/StockDetails/Components/Photo/service/PhotoManager';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { useFeatures } from '@/composables/useFeatures';
import CommonUtils from '@/Domains/StockDetails/Utils/CommonUtils';
import AccessRestrictedBanner from '@/components/ui/banners/AccessRestricted.vue';
import InProgress from '@/components/ui/banners/InProgress.vue';

const PhotoSlot = defineAsyncComponent(
    () => import('@/Domains/StockDetails/Components/Photo/PhotoSlot.vue')
);
const PhotoBanner = defineAsyncComponent(() => import('./banner/PhotoBanner.vue'));

const { proxy } = getCurrentInstance();
const route = proxy.$route;

const { can } = usePermissions();
const { isEnabled } = useFeatures();

const isPhotosEnabled = isEnabled('PHOTO_MANAGEMENT');
const canViewPhotos = computed(() => can('card_sp:photos:view'));
const canEditPhotos = computed(() => can('card_sp:photos:edit'));

const store = useCharacteristicsStore();
const isEditing = ref(false);
const showSnackbar = ref(false);
const snackbarMessage = ref('');
const loadError = ref('');

const propertyUid = CommonUtils.getPropertyUid(null);
const photoManager = new PhotoManager(propertyUid);

const isLoading = computed(() => photoManager.isLoading.value);
const isSaving = computed(() => photoManager.isSaving.value);

const hasPhotoSlots = computed(() => {
  return photoManager.photoSlotDefinitions.value.length > 0;
});

provide('photoManager', photoManager);
provide('canEditPhotos', canEditPhotos);

const handleFileChange = async (file: File, slotNumber: number) => {
  if (!canEditPhotos.value) return;

  const result = await photoManager.uploadPhoto(file, slotNumber);
  showSnackbar.value = true;
  snackbarMessage.value = result.message || '';

  if (result.success) {
    await store.refreshPropertyState();
  }
};

const handleSetMainPhoto = async (slotNumber: number) => {
  if (!canEditPhotos.value) return;

  const result = photoManager.setMainPhoto(slotNumber);
  showSnackbar.value = true;
  snackbarMessage.value = result.message || '';

  if (result.success) {
    await store.refreshPropertyState();
  }
};

const handleDeletePhoto = async (slotNumber: number) => {
  if (!canEditPhotos.value) return;

  const result = photoManager.deletePhoto(slotNumber);
  showSnackbar.value = true;
  snackbarMessage.value = result.message || '';

  if (result.success) {
    await store.refreshPropertyState();
  }
};

const startEditing = () => {
  if (canEditPhotos.value) {
    isEditing.value = true;
  }
};

const cancelEditing = async () => {
  isEditing.value = false;
  const result = await photoManager.loadData();
  if (!result.success) {
    showSnackbar.value = true;
    snackbarMessage.value = result.error || 'Ошибка при загрузке данных';
  }
};

const savePhotos = async () => {
  if (!canEditPhotos.value) return;

  const result = await photoManager.savePhotos();

  showSnackbar.value = true;
  snackbarMessage.value = result.message || '';

  if (result.success) {
    isEditing.value = false;
    await store.refreshPropertyState();
  }
};

onMounted(async () => {
  if (canViewPhotos.value && isPhotosEnabled.value) {
    const result = await photoManager.loadData();
    if (!result.success) {
      loadError.value = result.error || 'Ошибка при загрузке данных';
    }
  }
});
</script>

<style lang="sass" scoped>
@import 'styles/photo-styles'
@include photo-tab-styles

.loader-container
  display: flex
  justify-content: center
  align-items: center
  min-height: 200px

.disabled-button
  opacity: 0.5
  cursor: not-allowed
</style>