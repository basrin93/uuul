<template>
  <div class="buyer-search-input">
    <label class="field-label">Поиск покупателя</label>
    <v-autocomplete
      v-model="selectedBuyer"
      :items="filteredBuyers"
      :search-input.sync="searchQuery"
      :loading="clientSearchStore.isClientLoading"
      item-text="display_name"
      item-value="id"
      placeholder="Поиск по ИНН, контактам или имени"
      dense
      outlined
      hide-details="auto"
      clearable
      no-filter
      :menu-props="{ maxHeight: '300px' }"
      @input="onBuyerSelected"
      @click:clear="onClear"
    >
      <template #item="{ item }">
        <div class="buyer-item py-2">
          <div class="buyer-name">{{ item.name }}</div>
          <div class="buyer-details">
            <span class="text-caption grey--text">
              {{ formatBuyerDetails(item) }}
            </span>
          </div>
        </div>
      </template>

      <template #no-data>
        <div class="px-4 py-2">
          <div v-if="clientSearchStore.clientError" class="text-center error--text">
            {{ clientSearchStore.clientError }}
          </div>
          <div v-else-if="!searchQuery" class="text-center grey--text">
            Введите данные покупателя для поиска
          </div>
          <div v-else-if="searchQuery.length < 3" class="text-center grey--text">
            Введите минимум 3 символа для поиска
          </div>
          <div v-else-if="readyToSearch || clientSearchStore.isClientLoading" class="text-center grey--text">
            Поиск...
          </div>
          <div v-else-if="searchCompleted" class="text-center grey--text">
            Покупатель не найден. Пожалуйста, создайте его
          </div>
        </div>
      </template>
    </v-autocomplete>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';
import { getMainEmail, getMainPhone } from '@/Domains/StockDetails/Utils/ClientDataUtils';

interface ClientFromAPI {
  uid: string;
  fullName: string;
  shortName: string;
  inn: string;
  clientType: string;
  phones: Array<{
    phone: string;
    is_main: boolean;
  }>;
  emails: Array<{
    email: string;
    is_main: boolean;
  }>;
}

const selectedBuyer = ref<string | null>(null);
const searchQuery = ref('');
const searchCompleted = ref(false);
const readyToSearch = ref(false);

const clientSearchStore = useClientSearchStore();

interface Buyer {
  id: string;
  name: string;
  inn: string | null;
  phone: string;
  email: string;
  display_name?: string;
  matched_by?: 'inn' | 'phone' | 'email';
  clientType?: string;
}

interface Props {
  modelValue?: string;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'buyer-selected', buyer: Buyer): void;
  (e: 'clear'): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
});

const emit = defineEmits<Emits>();

// Поиск покупателей по запросу
const filteredBuyers = computed(() => {
  return clientSearchStore.clients.map((client: ClientFromAPI) => {
    const query = searchQuery.value.toLowerCase();

    let matchedBy: 'inn' | 'phone' | 'email' | 'name' = 'inn';

    const mainPhone = getMainPhone(client.phones) || '';
    const mainEmail = getMainEmail(client.emails) || '';
    
    if (mainPhone && mainPhone.toLowerCase().includes(query)) {
      matchedBy = 'phone';
    } else if (mainEmail && mainEmail.toLowerCase().includes(query)) {
      matchedBy = 'email';
    }

    return {
      id: client.uid,
      name: client.fullName || '',
      inn: client.inn || '',
      phone: mainPhone,
      email: mainEmail,
      display_name: client.fullName || '',
      matched_by: matchedBy,
    };
  });
});

// Функция для форматирования строки с данными покупателя
const formatBuyerDetails = (item: any): string => {
  const details = [];
  
  // ИНН - всегда показываем
  details.push(`ИНН: ${item.inn || 'не указан'}`);
  
  // Телефон - показываем только если есть
  if (item.phone) {
    details.push(item.phone);
  }
  
  // Email - показываем только если есть  
  if (item.email) {
    details.push(item.email);
  }
  
  // Если нет ни телефона, ни email
  if (!item.phone && !item.email) {
    details.push('контакты не указаны');
  }
  
  return details.join(' • ');
};

let searchTimeout: number | null = null;

const onBuyerSelected = (buyerId: string) => {
  clientSearchStore.clearSavedInn();
  const client = clientSearchStore.findCurrentClient(buyerId);

  if (client) {
    const mainPhone = getMainPhone(client.phones) || '';
    const mainEmail = getMainEmail(client.emails) || '';

    const buyer: Buyer = {
      id: client.uid,
      name: client.fullName,
      inn: client.inn,
      phone: mainPhone,
      email: mainEmail,
      clientType: client.clientType,
    };
    
    emit('buyer-selected', buyer);
    emit('update:modelValue', client.fullName);
  } else {
    console.warn('⚠️ BuyerSearchInput: Клиент не найден');  
  }
};

const onClear = () => {
  clientSearchStore.clearSavedInn();
  selectedBuyer.value = null;
  searchQuery.value = '';
  searchCompleted.value = false;
  readyToSearch.value = false;

  // Очищаем данные в store
  clientSearchStore.clearClients();
  clientSearchStore.clearCurrentClient();

  emit('clear');
  emit('update:modelValue', '');
};

watch(searchQuery, newQuery => {

  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  if (!newQuery || newQuery.trim() === '') {
    console.log('🧹 Очистка из-за пустого запроса:', newQuery);
    clientSearchStore.clearClients();
    if (newQuery !== null) {
      clientSearchStore.clearSavedInn();
    }

    searchCompleted.value = false;
    readyToSearch.value = false;
    return;
  }

  searchCompleted.value = false;

  if (newQuery.length >= 3) {
    readyToSearch.value = true;
    
    searchTimeout = setTimeout(async () => {
      readyToSearch.value = false;
      await clientSearchStore.searchClient(newQuery);
      searchCompleted.value = true;
      
      if (clientSearchStore.clients.length === 0) {
        clientSearchStore.saveInnForAutofill(newQuery);
      } else {
        clientSearchStore.clearSavedInn();
      }
    }, 1000); 
  } else {
    readyToSearch.value = false;
  }
});

watch(
  () => props.modelValue,
  newValue => {
    if (!newValue) {
      selectedBuyer.value = null;
      searchQuery.value = '';
      searchCompleted.value = false;
      readyToSearch.value = false;
    }
  }
);

onUnmounted(() => {
  if (searchTimeout) clearTimeout(searchTimeout);
});
</script>

<style lang="sass" scoped>
.buyer-search-input
  .field-label
    display: block
    font-size: 14px
    color: rgba(0, 0, 0, 0.6)
    margin-bottom: 8px
    font-weight: 400

.buyer-item
  width: 100%

  .buyer-name
    font-weight: 500
    font-size: 14px
    color: rgba(0, 0, 0, 0.87)
    margin-bottom: 4px

  .buyer-details
    display: flex
    align-items: center
    gap: 4px

    .text-caption
      font-size: 12px

:deep(.v-select__selections)
  .v-select__selection--comma
    margin: 0 !important

:deep(.v-autocomplete)
  .v-input__control
    .v-input__slot
      padding: 0 12px

  .v-select__slot
    .v-select__selections
      padding: 0

:deep(.v-menu__content)
  .v-list-item
    padding: 8px 16px

    &:hover
      background-color: rgba(0, 0, 0, 0.04)
</style>