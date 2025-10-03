<template>
  <div class="photo-slot" :class="{ 'photo-slot--editing': isEditing }">
    <!-- Диалог подтверждения -->
    <v-dialog v-model="showConfirmDialog" max-width="400">
      <v-card>
        <v-card-title>Подтверждение действия</v-card-title>
        <v-card-text> Установить это изображение как главное фото? </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="showConfirmDialog = false">Отмена</v-btn>
          <v-btn color="primary" variant="text" @click="confirmSetMain">Да</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Заголовок слота -->
    <div class="photo-slot__header">
      <span class="photo-slot__number">{{ slotData.order }}</span>
      <span class="photo-slot__description">{{ slotData.description }}</span>
    </div>

    <div class="photo-slot__content">
      <!-- Если есть фото для этого слота -->
      <template v-if="photo && photo.url">
        <div class="photo-slot__image-container">
          <img
            :src="processedPhotoUrl"
            :alt="photo.name || slotData.description"
            class="photo-slot__image"
          />

          <!-- Кнопки управления в режиме редактирования -->
          <template v-if="isEditing">
            <v-btn
              icon
              variant="flat"
              color="primary"
              size="small"
              class="photo-slot__main-btn"
              :class="{ 'photo-slot__main-btn--active': isMainPhoto }"
              @click="handleSetMain"
            >
              <v-icon>{{ isMainPhoto ? 'mdi-star' : 'mdi-star-outline' }}</v-icon>
            </v-btn>

            <v-btn
              icon
              variant="flat"
              color="error"
              size="small"
              class="photo-slot__delete-btn"
              @click="handleDelete"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </template>

          <!-- Индикатор главного фото (не в режиме редактирования) -->
          <div v-else-if="isMainPhoto" class="photo-slot__main-indicator">
            <v-icon color="#FFC107">mdi-star</v-icon>
          </div>
        </div>
      </template>

      <!-- Пустой слот с возможностью загрузки в режиме редактирования -->
      <template v-else-if="isEditing">
        <div class="photo-slot__upload">
          <input
            ref="fileInput"
            type="file"
            class="photo-slot__file-input"
            accept="image/*"
            @change="handleFileChange"
          />
          <v-btn
            variant="outlined"
            color="primary"
            size="small"
            prepend-icon="mdi-upload"
            @click="openFileDialog"
          >
            Выберите файл
          </v-btn>
        </div>
      </template>

      <!-- Пустой слот в режиме просмотра -->
      <template v-else>
        <div class="photo-slot__empty">
          <v-icon size="large" color="grey-lighten-1">mdi-image-off</v-icon>
          <span>Нет фото</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineEmits, defineProps, computed, ref, nextTick } from 'vue';
import { useImageUrl } from '@/composables/useImageUrl';

interface PhotoSlotProps {
  slotData: {
    order: number;
    description: string;
    is_required: boolean;
    url?: string | null;
  };
  isEditing: boolean;
  photo: {
    slot_number: number;
    name: string | null;
    url: string | null;
    is_main: boolean | null;
  } | null;
}

const props = defineProps<PhotoSlotProps>();
const emit = defineEmits(['file-change', 'set-main', 'delete']);

const { processImageUrl } = useImageUrl();
const fileInput = ref<HTMLInputElement | null>(null);
const showConfirmDialog = ref(false);

const isMainPhoto = computed(() => {
  return Boolean(props.photo?.is_main === true);
});

const processedPhotoUrl = computed(() => processImageUrl(props.photo?.url));

function openFileDialog() {
  nextTick(() => {
    if (fileInput.value) {
      fileInput.value.click();
    }
  });
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    emit('file-change', input.files[0]);
    input.value = '';
  }
}

function handleSetMain() {
  if (!props.photo || !props.isEditing) return;

  showConfirmDialog.value = true;
}

function confirmSetMain() {
  showConfirmDialog.value = false;
  emit('set-main');
}

function handleDelete() {
  if (!props.photo || !props.isEditing) return;

  emit('delete');
}
</script>

<style lang="sass" scoped>
@import 'styles/photo-styles'
@include photo-slot-styles
</style>
