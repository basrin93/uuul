<template>
  <v-dialog v-model="show" persistent max-width="500" :z-index="1000000">
    <v-card>
      <v-card-title class="headline d-flex align-center">
        <v-icon color="error" class="mr-2">mdi-lock-outline</v-icon>
        Недостаточно прав
      </v-card-title>

      <v-card-text class="pt-4">
        {{ message || 'У вас недостаточно прав для просмотра данного раздела' }}
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" text @click="$emit('action')">
          {{ actionText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{
  show: boolean;
  message?: string;
  actionText: string;
}>();

defineEmits<{
  action: [];
}>();
</script>
