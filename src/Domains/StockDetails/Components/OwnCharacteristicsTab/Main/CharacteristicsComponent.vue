<template>
  <div v-if="canViewCard">
    <div class="table-content">
      <v-snackbar
          v-model="showNotification"
          :color="notificationColor"
          :timeout="3000"
          location="top"
      >
        {{ notificationMessage }}
        <template v-slot:actions>
          <v-btn color="white" text @click="hideNotification"> Закрыть </v-btn>
        </template>
      </v-snackbar>

      <v-progress-linear
          v-if="isRefreshingData"
          indeterminate
          color="primary"
          class="refresh-indicator"
      />

      <div class="equipment-toolbar">
        <div class="toolbar-content">
          <v-btn
              class="equipment-btn"
              :disabled="!canAddEquipment"
              @click="openEquipmentModal"
          >
            <v-icon left>{{ canAddEquipment ? 'mdi-car-cog' : 'mdi-lock' }}</v-icon>
            Выбрать комплектацию
          </v-btn>

          <v-btn
              class="participants-btn"
              :disabled="!leasingAgreementUid || !canAddParticipants"
              @click="openParticipantsModal"
          >
            <v-icon left>{{ canAddParticipants ? 'mdi-account-multiple-plus' : 'mdi-lock' }}</v-icon>
            Выбрать участников ДЛ
          </v-btn>
        </div>
      </div>

      <div class="reference-wrapper">
        <EquipmentReference :equipment-data="equipmentReference" :partials="partialsData" />
      </div>

      <div class="sections-wrapper">
        <div
            v-for="(section, sectionIndex) in characteristics"
            :key="sectionIndex"
            class="section-block"
            :class="{
            'is-active': activeSection === sectionIndex,
            'is-collapsed': collapsedSections.includes(sectionIndex),
          }"
        >
          <div class="section-header" @click="toggleSection(sectionIndex)">
            <div class="section-marker"></div>
            <h3 class="section-title">{{ section.title }}</h3>
            <div class="collapse-indicator">
              <v-icon size="16">
                {{
                  collapsedSections.includes(sectionIndex) ? 'mdi-chevron-right' : 'mdi-chevron-down'
                }}
              </v-icon>
            </div>
          </div>

          <transition name="collapse">
            <div v-show="!collapsedSections.includes(sectionIndex)" class="section-content">
              <div class="items-wrapper">
                <transition-group name="items" tag="div" class="items-grid">
                  <div
                      v-for="(item, itemIndex) in section.items"
                      :key="itemIndex"
                      class="item-row"
                      :class="{
                      'is-editing': isEditing,
                      'is-active': isActiveField(sectionIndex, itemIndex),
                    }"
                  >
                    <div class="item-content">
                      <label :for="`input-${sectionIndex}-${itemIndex}`" class="item-label">
                        {{ item.title }}
                      </label>
                      <div class="item-value">
                        <InputComponent
                            v-model="item.value"
                            :is-editing="isEditing"
                            :id="`input-${sectionIndex}-${itemIndex}`"
                            @blur="onValidateField(item)"
                            @focus="onFocusField(sectionIndex, itemIndex)"
                        />
                      </div>
                    </div>
                  </div>
                </transition-group>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <EquipmentSelectionModal
          v-model="showEquipmentModal"
          :item-uid="itemUid"
          @saved="handleEquipmentSaved"
          @error="handleEquipmentError"
      />

      <ParticipantsModal
          v-if="leasingAgreementUid"
          v-model="showParticipantsModal"
          :leasing-agreement-uid="leasingAgreementUid"
          @participant-added="handleParticipantAdded"
      />
    </div>
  </div>
  <div v-else>
    <AccessRestricted />
  </div>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import InputComponent from '@/components/ui/inputs/InputComponent.vue';
import EquipmentSelectionModal from '@/Domains/StockDetails/Components/Equipment/EquipmentComponent.vue';
import { usePropertyDetailStore } from '@/Domains/StockDetails/Stores/PropertyDetailStore';
import ParticipantsModal from '@/Domains/StockDetails/Components/Participants/ParticipantsModal.vue';
import EquipmentReference from '../../Equipment/EquipmentReference.vue';
import { useNotifications } from '@/common/useNotifications';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import AccessRestricted from '@/components/ui/banners/AccessRestricted.vue';

interface CharacteristicItem {
  title: string;
  value: string | number;
}

interface CharacteristicSection {
  title: string;
  items: CharacteristicItem[];
}

interface Props {
  characteristics: CharacteristicSection[];
  isEditing?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'validate-field': [item: CharacteristicItem];
  'participant-added': [];
  'data-updated': [];
}>();

const { proxy } = getCurrentInstance();
const route = proxy.$route;
const propertyDetailStore = usePropertyDetailStore();
const { can } = usePermissions();

const {
  showNotification,
  notificationMessage,
  notificationColor,
  showSuccessNotification,
  showErrorNotification,
  hideNotification,
} = useNotifications();

const activeSection = ref<number | null>(null);
const activeField = ref<{ section: number; item: number } | null>(null);
const collapsedSections = ref<number[]>([]);
const showEquipmentModal = ref(false);
const showParticipantsModal = ref(false);

const isRefreshingData = ref(false);

// --- Проверка прав доступа ---
const canViewCard = computed(() => can('card_sp:general:main:view'));
const canAddEquipment = computed(() => can('card_sp:general:main:equipment:add'));
const canAddParticipants = computed(() => can('card_sp:general:main:participant:add'));

const itemUid = computed(() => {
  return (route.query.uid as string) || null;
});

const leasingAgreementUid = computed(() => {
  return propertyDetailStore.leasingContractUid;
});

const equipmentReference = computed(() => {
  const equipmentData = propertyDetailStore.equipmentData;
  if (!equipmentData) return null;

  return equipmentData.map(item => ({
    code: item.Code,
    name: item.Name,
    value: item.Value,
  }));
});

const partialsData = computed(() => {
  return propertyDetailStore.partials || [];
});

const isActiveField = (sectionIndex: number, itemIndex: number): boolean => {
  return activeField.value?.section === sectionIndex && activeField.value?.item === itemIndex;
};

const toggleSection = (sectionIndex: number) => {
  const index = collapsedSections.value.indexOf(sectionIndex);
  if (index === -1) {
    collapsedSections.value.push(sectionIndex);
  } else {
    collapsedSections.value.splice(index, 1);
  }
};

const openEquipmentModal = () => {
  if (!canAddEquipment.value) {
    showErrorNotification('Нет прав для добавления комплектации');
    return;
  }
  showEquipmentModal.value = true;
};

const openParticipantsModal = () => {
  if (!canAddParticipants.value) {
    showErrorNotification('Нет прав для добавления участников ДЛ');
    return;
  }
  if (!leasingAgreementUid.value) {
    showErrorNotification('Не найден договор лизинга для добавления участников');
    return;
  }
  showParticipantsModal.value = true;
};

const onValidateField = (item: CharacteristicItem) => {
  emit('validate-field', item);
  activeField.value = null;
};

const onFocusField = (sectionIndex: number, itemIndex: number) => {
  const index = collapsedSections.value.indexOf(sectionIndex);
  if (index !== -1) {
    collapsedSections.value.splice(index, 1);
  }

  activeSection.value = sectionIndex;
  activeField.value = { section: sectionIndex, item: itemIndex };
};

const refreshData = async () => {
  if (!itemUid.value) return;

  try {
    isRefreshingData.value = true;
    await propertyDetailStore.fetchPropertyDetail(itemUid.value);
    emit('data-updated');
  } catch (error) {
    console.error('Ошибка при обновлении данных:', error);
    showErrorNotification('Ошибка при обновлении данных');
  } finally {
    isRefreshingData.value = false;
  }
};

const handleEquipmentSaved = async () => {
  showEquipmentModal.value = false;
  showSuccessNotification('Комплектация успешно сохранена');
  await refreshData();
};

const handleEquipmentError = () => {
  showErrorNotification('Ошибка при сохранении комплектации');
};

const handleParticipantAdded = async () => {
  showParticipantsModal.value = false;
  showSuccessNotification('Участник ДЛ успешно добавлен');
  await refreshData();
  emit('participant-added');
};
</script>

<style lang="sass" scoped>
@import 'styles/Characteristics'
</style>