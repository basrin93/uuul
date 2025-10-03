<template>
  <div v-if="canView" class="leasing-agreements-tab">
    <div v-if="isLoading" class="loading-container">
      <v-progress-circular indeterminate color="primary" />
    </div>
    <v-card v-else class="agreements-card">
      <v-card-title class="py-3 px-4 d-flex align-center title-container">
        <div class="d-flex align-center">
          <v-icon size="20" class="mr-2" color="primary">mdi-file-document-outline</v-icon>
          <span>Договоры лизинга</span>
          <v-chip
              v-if="agreements.length > 0"
              size="small"
              color="primary"
              variant="outlined"
              class="ml-2"
          >
            {{ agreements.length }}
          </v-chip>
        </div>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text class="pa-0">
        <div v-if="agreements.length === 0" class="no-data">
          <v-icon size="32" color="grey-lighten-1" class="mb-2"
          >mdi-file-document-off-outline</v-icon
          >
          <p>Нет данных о договорах лизинга</p>
        </div>
        <div v-else class="table-wrapper">
          <v-data-table
              :headers="headers"
              :items="agreements"
              :items-per-page="10"
              class="leasing-table"
              :footer-props="{
              itemsPerPageText: 'Показать по',
              itemsPerPageOptions: [5, 10, 15, 20],
            }"
              density="comfortable"
          >
            <!-- Кастомные ячейки для форматирования -->
            <template v-slot:item.number="{ item }">
              <div class="font-weight-medium text-primary">{{ item.number }}</div>
            </template>

            <template v-slot:item.purchase_price="{ item }">
              <div class="text-right">{{ formatter.formatCurrency(item.purchase_price) }}</div>
            </template>

            <template v-slot:item.termination_date="{ item }">
              {{ formatter.formatDate(item.termination_date, false) }}
            </template>

            <template v-slot:item.seizure_date="{ item }">
              {{ formatter.formatDate(item.seizure_date, false) }}
            </template>
          </v-data-table>
        </div>
      </v-card-text>
    </v-card>
  </div>
  <div v-else>
    <AccessRestricted />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import LeasingAgreementsService, {
  LeasingAgreement,
} from '@/Domains/StockDetails/API/LeasingMainTab/LeasingAgreementsService';
import { formatter } from '@/utils/FormatterService';
import { usePermissions } from '@/composables/Permissions/usePermissions';
import AccessRestricted from '@/components/ui/banners/AccessRestricted.vue';

const props = defineProps<{
  itemUid: string;
}>();

const { can } = usePermissions();
const isLoading = ref(true);
const agreements = ref<LeasingAgreement[]>([]);

// --- ПРОВЕРКА ПРАВА НА ПРОСМОТР ---
const canView = computed(() => can('card_sp:general:leasing_agreements:view'));

// Определение заголовков таблицы
const headers = [
  { text: 'Номер договора', value: 'number', width: '150px', sortable: true },
  { text: 'Лизингополучатель', value: 'lessee.name', width: '180px' },
  { text: 'ИНН ЛП', value: 'lessee.inn', width: '120px' },
  { text: 'Лизингодатель', value: 'lessor.name', width: '180px' },
  { text: 'ИНН ЛД', value: 'lessor.inn', width: '120px' },
  { text: 'Поставщик', value: 'supplier.name', width: '180px' },
  { text: 'ИНН П', value: 'supplier.inn', width: '120px' },
  {
    text: 'Стоимость по ДКП',
    value: 'purchase_price',
    width: '150px',
    sortable: true,
    align: 'end',
  },
  { text: 'Дата расторжения', value: 'termination_date', width: '150px' },
  { text: 'Дата изъятия', value: 'seizure_date', width: '150px' },
];

const fetchAgreements = async () => {
  if (!props.itemUid) return;

  try {
    isLoading.value = true;
    const result = await LeasingAgreementsService.fetchLeasingAgreements(props.itemUid);
    agreements.value = result;
  } catch (error) {
    console.error('Ошибка при загрузке договоров лизинга:', error);
    agreements.value = [];
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchAgreements();
});

watch(
    () => props.itemUid,
    newUid => {
      if (newUid) {
        fetchAgreements();
      }
    }
);
</script>

<style scoped lang="sass">
@import 'styles/leasing-argreement-tab'
</style>
