<template>
  <v-dialog v-model="localDialog" :max-width="maxWidth">
    <v-card>
      <v-card-title class="modal-header">
        <slot name="header">
          <span class="modal-title">{{ title }}</span>
          <v-spacer />
          <v-btn icon @click="closeModal">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </slot>
      </v-card-title>

      <v-card-text class="modal-content">
        <slot />
      </v-card-text>

      <v-card-actions class="modal-actions">
        <slot name="actions" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  value: boolean;
  title?: string;
  maxWidth?: string | number;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  maxWidth: '600px',
});

const emit = defineEmits<{
  input: [value: boolean];
}>();

const localDialog = ref(false);

watch(
  () => props.value,
  newValue => {
    localDialog.value = newValue;
  },
  { immediate: true }
);

watch(localDialog, newValue => {
  emit('input', newValue);
});

const closeModal = () => {
  localDialog.value = false;
};
</script>

<style scoped lang="sass">
.modal-header
  display: flex
  justify-content: space-between
  align-items: center
  padding: 16px 24px
  border-bottom: 1px solid rgba(0, 0, 0, 0.08)
  background: $alfa_friendly_background_light

.modal-title
  font-weight: 500
  color: $alfa_friendly_background_hard

.modal-content
  padding: 24px

.modal-actions
  padding: 16px 24px
  background: $alfa_friendly_background_light
  gap: 12px
</style>
