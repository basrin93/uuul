<template>
  <div>
    <div v-if="item._skeleton" :class="skeletonClass" />

    <template v-else>
      <component
          v-if="renderer.component"
          :is="renderer.component"
          v-bind="renderer.props"
      />
      <span v-else v-html="renderer.content" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, Component } from 'vue';
import TagsCell from '@/components/ui/Tags.vue';
import ResponsibleCell from '@/components/ui/ResponsibleCell.vue';
import TruncatedTextTooltip from '@/components/ui/TruncatedTextTooltip.vue';
import StatusBadge from '@/Domains/Stock/Components/StatusBadge.vue';
import ClassifiedAdsCell from '@/Domains/Stock/Components/DataTable/components/ClassifiedAdsCell.vue';
import { highlightText } from '@/utils/highlight';
import { CLASSIFIED_ADS_PLATFORMS } from '@/Domains/Stock/Components/DataTable/constants/DataTableFields';

// --- Типы ---
interface FieldHandler {
  component: Component;
  props: (item: any) => Record<string, any>;
  skeletonClass: string;
}

// --- PROPS ---
interface Props {
  item: any;
  fieldPath: string;
  search?: string;
  index?: number;
}
const props = withDefaults(defineProps<Props>(), {
  search: '',
  index: 0,
});

// --- БЕЗОПАСНЫЙ ХЕЛПЕР ДЛЯ ВЛОЖЕННЫХ ДАННЫХ ---
function safeGetNestedValue(obj: any, path: string): any {
  if (!path || typeof path !== 'string' || !obj) {
    return null;
  }
  const value = path.split('.').reduce((acc, part) => acc && acc[part], obj);
  return value ?? null;
}

// --- КОНФИГУРАЦИЯ ---
const HIGHLIGHTED_FIELDS = new Set([
  'vin',
  'lot_number',
  'state_number',
  'leasing_contract.leasing_contract_number',
]);

const FIELD_HANDLERS: Record<string, FieldHandler> = {
  'status.name': {
    component: StatusBadge,
    props: item => ({ label: item.status?.name || '' }),
    skeletonClass: 'skeleton-badge',
  },
  tags: {
    component: TagsCell,
    props: item => ({ tags: item.tags }),
    skeletonClass: 'skeleton-tags',
  },
  'responsible.employee_display': {
    component: ResponsibleCell,
    props: item => ({ responsibleData: item.responsible }),
    skeletonClass: 'skeleton-text-medium',
  },
  comment: {
    component: TruncatedTextTooltip,
    props: item => ({ text: item.comment || '', maxLength: 50, maxWidth: '300px' }),
    skeletonClass: 'skeleton-text-long',
  },
  'sale.source_comment': {
    component: TruncatedTextTooltip,
    props: item => ({ text: item.sale?.source_comment || '', maxLength: 50, maxWidth: '300px' }),
    skeletonClass: 'skeleton-text-long',
  },
  'parking.address': {
    component: TruncatedTextTooltip,
    props: item => ({ text: item.parking?.address || '', maxLength: 40, maxWidth: '300px' }),
    skeletonClass: 'skeleton-text-long',
  },
};

CLASSIFIED_ADS_PLATFORMS.forEach(platform => {
  FIELD_HANDLERS[platform.value] = {
    component: ClassifiedAdsCell,
    props: item => {
      const adData = safeGetNestedValue(item, platform.value);
      return {
        classifiedAd: adData || null,
        platform: platform.key,
      };
    },
    skeletonClass: 'skeleton-text-short',
  };
});

const SKELETON_CLASS_MAP: Record<string, string> = {
  index: 'skeleton-index',
  vin: 'skeleton-text-long',
  lot_number: 'skeleton-text-short',
  state_number: 'skeleton-text-medium',
  'leasing_contract.leasing_contract_number': 'skeleton-text-long',
};

// --- ОСНОВНАЯ ЛОГИКА РЕНДЕРА ---

const renderer = computed<{ component?: Component; props?: Record<string, any>; content?: string }>(
    () => {
      const { fieldPath, item, search, index } = props;

      // Проверяем, есть ли специальный обработчик для этого поля
      const handler = FIELD_HANDLERS[fieldPath];
      if (handler) {
        return {
          component: handler.component,
          props: handler.props(item),
        };
      }

      // Обработка для поля индекса
      if (fieldPath === 'index') {
        return { content: String(index) };
      }

      // Стандартная обработка для текстовых полей
      const textValue = safeGetNestedValue(item, fieldPath);
      const displayValue = textValue === null ? '-' : String(textValue);
      const content = HIGHLIGHTED_FIELDS.has(fieldPath)
          ? highlightText(displayValue, { searchValue: search })
          : displayValue;

      return { content };
    }
);

const skeletonClass = computed(() => {
  return (
      FIELD_HANDLERS[props.fieldPath]?.skeletonClass ||
      SKELETON_CLASS_MAP[props.fieldPath] ||
      'skeleton-text-medium'
  );
});
</script>