<template>
  <div v-if="canView" class="comment-tab">
    <PropertyEditorToolbar
        :is-editing="isEditMode"
        :is-saving="isLoading"
        :is-form-valid="isValidComment"
        :can-edit="canEdit"
        @edit="startEdit"
        @save="saveComment"
        @cancel="cancelEdit"
    />

    <v-card elevation="0" class="comment-card">
      <v-card-title class="comment-header">
        <h3>Комментарий</h3>
      </v-card-title>

      <v-card-text class="comment-content">
        <div v-if="!isEditMode" class="comment-display">
          <div v-if="comment" class="comment-text">
            {{ comment }}
          </div>
          <div v-else class="no-comment">
            <v-icon color="grey" class="mr-2">mdi-comment-outline</v-icon>
            Комментарий не добавлен
          </div>
        </div>

        <div v-else class="comment-edit">
          <v-textarea
              v-model="editComment"
              label="Комментарий"
              placeholder="Введите комментарий..."
              rows="6"
              counter="500"
              :rules="commentRules"
              variant="outlined"
              :disabled="isLoading"
          ></v-textarea>
        </div>
      </v-card-text>
    </v-card>

    <v-snackbar v-model="showMessage" :color="messageType" timeout="3000" top>
      {{ message }}
    </v-snackbar>
  </div>
  <div v-else>
    <AccessRestricted />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, getCurrentInstance, watch } from 'vue';
import CommentService from '@/Domains/StockDetails/API/Comment/CommentService';
import PropertyEditorToolbar from '@/components/ui/PropertyEditorToolbar.vue';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import { usePropertyDetailStore } from '@/Domains/StockDetails/Stores/PropertyDetailStore';
import AccessRestricted from '@/components/ui/banners/AccessRestricted.vue';

const instance = getCurrentInstance();
const route = instance?.proxy?.$route;
const { can } = usePermissions();
const propertyDetailStore = usePropertyDetailStore();

const editComment = ref<string>('');
const isEditMode = ref(false);
const isLoading = ref(false);
const showMessage = ref(false);
const message = ref('');
const messageType = ref<'success' | 'error'>('success');

const uid = computed(() => route?.query?.uid as string);

// --- ПРОВЕРКИ ПРАВ ДОСТУПА ---
const canView = computed(() => can('card_sp:general:comment:view'));
const canEdit = computed(() => can('card_sp:general:comment:edit'));

const comment = computed(() => propertyDetailStore.currentPropertyDetail?.comment || '');

const commentRules = [
  (v: string) => !v || v.length <= 500 || 'Комментарий не должен превышать 500 символов',
];

const isValidComment = computed(() => {
  return editComment.value.length <= 500;
});

const startEdit = () => {
  if (!canEdit.value) return;
  editComment.value = comment.value || '';
  isEditMode.value = true;
};

const cancelEdit = () => {
  editComment.value = '';
  isEditMode.value = false;
};

const saveComment = async () => {
  if (!uid.value || !canEdit.value) return;

  isLoading.value = true;
  try {
    const response = await CommentService.updateComment(uid.value, editComment.value);

    if (response.success) {
      isEditMode.value = false;
      showSuccessMessage(response.message || 'Комментарий успешно сохранен');
      await propertyDetailStore.fetchPropertyDetail(uid.value);
    } else {
      showErrorMessage(response.message || 'Ошибка при сохранении комментария');
    }
  } catch (error) {
    console.error('Error saving comment:', error);
    showErrorMessage('Произошла ошибка при сохранении комментария');
  } finally {
    isLoading.value = false;
  }
};

const loadComment = async () => {
  if (!uid.value) return;
  await propertyDetailStore.fetchPropertyDetail(uid.value);
};

const showSuccessMessage = (msg: string) => {
  message.value = msg;
  messageType.value = 'success';
  showMessage.value = true;
};

const showErrorMessage = (msg: string) => {
  message.value = msg;
  messageType.value = 'error';
  showMessage.value = true;
};

watch(
    () => uid.value,
    async newUid => {
      if (newUid) {
        await loadComment();
      }
    },
    { immediate: true }
);

</script>

<style lang="sass" scoped>
.comment-tab
  padding: 24px

.comment-card
  border-radius: 12px
  border: 1px solid #e0e0e0

.comment-header
  padding: 20px 24px 16px
  border-bottom: 1px solid #f5f5f5

  h3
    font-size: 1.25rem
    font-weight: 600
    color: #1a1a1a

.comment-content
  padding: 24px

.comment-display
  min-height: 120px

.comment-text
  font-size: 1rem
  line-height: 1.6
  color: #333
  white-space: pre-wrap
  word-wrap: break-word

.no-comment
  display: flex
  align-items: center
  color: #666
  font-style: italic

@media (max-width: 768px)
  .comment-tab
    padding: 16px

  .comment-content
    padding: 16px

  .comment-header
    padding: 16px
</style>
