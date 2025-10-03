<template>
  <div v-if="shouldShowReference" class="equipment-reference">
    <div class="reference-content">
      <div class="reference-header">
        <v-icon size="18" class="info-icon">mdi-information</v-icon>
        <span class="reference-title">Справка</span>
      </div>

      <div class="reference-text">
        <div v-if="partialErrors" class="reference-section partials-section">
          <div class="partials-text" v-html="partialErrors"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface EquipmentItem {
  code: string;
  name: string;
  value: string;
}

interface PartialItem {
  reason: string;
  type: string;
  value?: string;
}

interface Props {
  equipmentData?: EquipmentItem[];
  partials?: PartialItem[];
}

const props = withDefaults(defineProps<Props>(), {
  equipmentData: () => [],
  partials: () => [],
});

const partialErrors = computed(() => {
  if (!props.partials?.length) return null;

  return props.partials
    .map(partial => {
      const reason = partial.reason === 'NotFound' ? 'В НРМ ОРИИ нет' : partial.reason;
      const type = getTypeTranslation(partial.type);

      // Если есть value, парсим и извлекаем значения
      let details = '';
      if (partial.value) {
        try {
          const parsedValue = JSON.parse(partial.value);
          if (Array.isArray(parsedValue)) {
            const values = parsedValue.map(item => item.Value).join(', ');
            details = ` (${values})`;
          }
        } catch (e) {}
      }

      return `${reason} ${type}${details}`;
    })
    .join(';<br>');
});

const getTypeTranslation = (type: string): string => {
  const translations = {
    Supplier: 'поставщика',
    Lessor: 'лизингодателя',
    Lessee: 'лизингополучателя',
    Equipment: 'комплектации',
  };
  return translations[type] || type;
};

const shouldShowReference = computed(() => {
  return props.equipmentData?.length || props.partials?.length;
});
</script>

<style lang="sass" scoped>
.equipment-reference
  background: rgba($alfa_friendly_background_light, 0.6)
  border: 1px solid rgba($alfa_friendly_background_medium, 0.3)
  border-radius: 12px
  padding: 16px
  margin-bottom: 16px

.reference-content
  @include flex(column, flex-start, flex-start)
  gap: 8px

.reference-header
  @include flex(row, flex-start, center)
  gap: 8px

.info-icon
  color: $alfa_friendly_background_medium

.reference-title
  font-size: 13px
  font-weight: 500
  color: $alfa_friendly_background_medium
  text-transform: uppercase
  letter-spacing: 0.5px

.reference-text
  font-size: 14px
  line-height: 1.4
  color: $alfa_friendly_background_hard

.reference-section
  margin-bottom: 8px

  &:last-child
    margin-bottom: 0

.reference-details
  font-weight: 500
  color: $alfa_primary-blue

.partials-section
  .partials-text
    font-weight: 400
    color: $alfa_friendly_background_hard
    line-height: 1.5
</style>
