<template>
  <div class="property-editor-toolbar">
    <div class="edit-actions" v-if="isEditing">
      <Button
          label="Сохранить"
          icon="mdi-check"
          :loading="isSaving"
          class="save-button"
          :disabled="!isFormValid"
          @click="$emit('save')"
          style="color: #fff !important"
      />
      <Button label="Отмена" icon="mdi-close" class="cancel-button" @click="$emit('cancel')" />
    </div>
    <Button
        v-else
        label="Редактировать"
        :icon="canEdit ? 'mdi-pencil-outline' : 'mdi-lock'"
        class="cancel-button"
        :disabled="!canEdit"
        @click="$emit('edit')"
    />
  </div>
</template>

<script setup lang="ts">
import Button from '@/components/ui/buttons/Button.vue';

defineProps({
  isEditing: {
    type: Boolean,
    required: true,
  },
  isSaving: {
    type: Boolean,
    required: true,
  },
  isFormValid: {
    type: Boolean,
    default: true,
  },
  // Prop для управления доступом к редактированию
  canEdit: {
    type: Boolean,
    default: true,
  },
});

defineEmits(['edit', 'save', 'cancel']);
</script>

<style scoped>
.property-editor-toolbar {
  margin: 12px 16px;
  display: flex;
  justify-content: flex-end;
}

.edit-actions {
  display: flex;
  gap: 1rem;
}

.save-button {
  background-color: #232b34;
  color: #fff !important;
}

.cancel-button,
.edit-button {
  border: 1px solid rgba(0, 0, 0, 0.12);
}

:deep(.save-button[disabled]),
:deep(.cancel-button[disabled]) {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
}
</style>

