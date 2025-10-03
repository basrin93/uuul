<template>
  <BaseModal v-model="localDialog" :title="title" :max-width="maxWidth">
    <v-form ref="formRef" v-model="formValid">
      <div class="field-group">
        <label class="field-label">
          Тип участника
          <span class="required-field">*</span>
        </label>
        <v-select
          v-model="selectedParticipantType"
          :items="participantTypes"
          item-text="text"
          item-value="value"
          dense
          placeholder="Выберите тип участника"
          :rules="[v => !!v || 'Обязательное поле']"
          @input="onParticipantTypeChange"
        />
      </div>

      <div class="field-group">
        <label class="field-label">
          Наименование
          <span class="required-field">*</span>
        </label>
        <v-select
          v-model="selectedParticipant"
          :items="getFilteredItems('participants', validParticipants)"
          item-text="name"
          item-value="uid"
          placeholder="Выберите участника"
          :rules="[v => !!v || 'Обязательное поле']"
          :loading="participantsStore.isLoading"
          @focus="onNameFieldFocus"
        >
          <template #prepend-item>
            <SelectSearchField filter-name="participants" />
          </template>
        </v-select>
      </div>
    </v-form>

    <template #actions>
      <v-btn outlined @click="resetForm">
        <v-icon left>mdi-refresh</v-icon>
        Сбросить
      </v-btn>
      <v-spacer />
      <v-btn
        color="primary"
        :loading="participantsStore.isAdding"
        :disabled="!formValid"
        @click="addParticipant"
      >
        Добавить
      </v-btn>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue';
import { useParticipantsStore } from '@/Domains/StockDetails/Stores/Participants/ParticipantsStore';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import BaseModal from '@/components/ui/BaseModal.vue';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';

interface ParticipantType {
  text: string;
  value: string;
}

interface Props {
  value: boolean;
  leasingAgreementUid?: string | null;
  title?: string;
  maxWidth?: string;
}

const props = withDefaults(defineProps<Props>(), {
  leasingAgreementUid: null,
  title: 'Выбор участников ДЛ',
  maxWidth: '600px',
});

const emit = defineEmits<{
  input: [value: boolean];
  'participant-added': [];
}>();

const participantsStore = useParticipantsStore();
const formRef = ref(null);
const formValid = ref(false);
const localDialog = ref(false);

const selectedParticipantType = ref<string | null>(null);
const selectedParticipant = ref<string | null>(null);

const searchService = new SelectSearchService(['participants']);
const searchValues = searchService.getSearchValues();

provide('searchService', searchService);
provide('searchValues', searchValues);

const participantTypes: ParticipantType[] = [
  { text: 'Поставщик', value: 'Supplier' },
  { text: 'Лизингодатель', value: 'Lessor' },
  { text: 'Лизингополучатель', value: 'Lessee' },
];

const validParticipants = computed(() => {
  return participantsStore.participants
    .filter(
      participant =>
        participant && typeof participant === 'object' && participant.uid && participant.name
    )
    .map(participant => ({
      ...participant,
      text: participant.name,
    }));
});

const getFilteredItems = (filterName: string, items: any[]) => {
  const searchQuery = searchValues[filterName]?.toLowerCase() || '';

  if (!searchQuery) return items;

  return items.filter(item => {
    const itemText = (item.text || item.name || '').toLowerCase();
    return itemText.includes(searchQuery);
  });
};

watch(
  () => props.value,
  newValue => {
    localDialog.value = newValue;
    if (newValue) {
      resetForm();
    }
  },
  { immediate: true }
);

watch(localDialog, newValue => {
  emit('input', newValue);
});

watch(
  selectedParticipantType,
  (newType, oldType) => {
    if (oldType !== null && newType !== oldType) {
      selectedParticipant.value = null;
      participantsStore.clearParticipants();
      searchService.clearSearch('participants');
    }
  },
  { immediate: false }
);

const onParticipantTypeChange = async (newType: string) => {
  if (newType) {
    selectedParticipant.value = null;
    participantsStore.clearParticipants();
    searchService.clearSearch('participants');

    const apiType = newType.toLowerCase();
    await participantsStore.loadParticipants(apiType);
  }
};

const onNameFieldFocus = async () => {
  if (selectedParticipantType.value && participantsStore.participants.length === 0) {
    const apiType = selectedParticipantType.value.toLowerCase();
    await participantsStore.loadParticipants(apiType);
  }
};

const addParticipant = async () => {
  if (!selectedParticipant.value || !props.leasingAgreementUid || !selectedParticipantType.value) {
    return;
  }

  try {
    await participantsStore.addParticipant(
      props.leasingAgreementUid,
      selectedParticipant.value,
      selectedParticipantType.value
    );

    emit('participant-added');
    localDialog.value = false;
  } catch (error) {
    console.error('Ошибка добавления участника:', error);
  }
};

const resetForm = () => {
  selectedParticipantType.value = null;
  selectedParticipant.value = null;
  participantsStore.clearParticipants();
  searchService.clearAllSearches();
  if (formRef.value) {
    formRef.value.resetValidation();
  }
};
</script>

<style scoped lang="sass">
.field-group
  margin-bottom: 20px

.field-label
  display: block
  margin-bottom: 8px
  font-size: 14px
  color: rgba(0, 0, 0, 0.6)
  font-weight: 500

.required-field
  color: $alfa_friendly_red
  margin-left: 4px
</style>
