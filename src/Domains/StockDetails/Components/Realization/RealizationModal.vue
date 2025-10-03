<template>
  <v-dialog v-model="showFormDialog" max-width="1000" persistent>
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <span>Данные о реализации ({{ getSaleTypeDisplayName(currentFormType) }})</span>
        <v-btn icon @click="handleCloseFormDialog">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="pa-6">
        <v-form ref="formRef" v-model="formValid">
          <v-row>
            <v-col cols="6">
              <label class="field-label">Дата реализации <span class="required">*</span></label>

              <v-menu
                  v-model="dateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  max-width="290px"
              >
                <template v-slot:activator="{ on }">
                  <v-text-field
                      :value="getFormattedDate(salesStore.generalForm.realizationDate)"
                      :rules="requiredRules"
                      dense
                      outlined
                      hide-details="auto"
                      readonly
                      placeholder="Выберите дату реализации"
                      prepend-inner-icon="mdi-calendar"
                      v-on="on"
                      clearable
                      @click:clear="clearDate"
                  />
                </template>

                <v-date-picker
                    v-model="salesStore.generalForm.realizationDate"
                    @input="dateMenu = false"
                    locale="ru"
                    :first-day-of-week="1"
                    color="primary"
                />
              </v-menu>
            </v-col>

            <v-col cols="6">
              <label class="field-label">Цена реализации <span class="required">*</span></label>
              <PriceField
                :key="`price-field-${formResetKey}`"
                name="realizationPrice"
                :initial-value="salesStore.generalForm.realizationPrice"
                :required="true"
                :min="100000"
                :max="999999999"
                @update:value="onPriceUpdate"
                @validation-change="onPriceValidationChange"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label">Дельта (руб.)</label>
              <v-text-field
                  :value="salesStore.currentDelta.rub"
                  dense
                  outlined
                  readonly
                  hide-details
                  class="calculated-field"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label">Дельта (%)</label>
              <v-text-field
                  :value="salesStore.currentDelta.percent"
                  dense
                  outlined
                  readonly
                  hide-details
                  class="calculated-field"
              />
            </v-col>

            <template v-if="currentFormType === saleTypes.MONEY_REALIZATION">
              <v-col cols="6">
                <label class="field-label">Инициатор</label>
                <v-select
                    v-model="salesStore.moneyForm.initiator"
                    :items="getFilteredItems('initiator', salesStore.saleInitiatorsForSelect)"
                    item-text="text"
                    item-value="value"
                    dense
                    outlined
                    hide-details="auto"
                    clearable
                    @click:clear="handleMoneyInitiatorClear"
                >
                  <template #prepend-item>
                    <SelectSearchField filter-name="initiator" />
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6">
                <label class="field-label">Договор <span class="required">*</span></label>
                <v-text-field
                    v-model.trim="salesStore.moneyForm.contractNumber"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="contractValidationRules"
                    placeholder="Введите номер договора"
                />
              </v-col>
            </template>

            <template v-else>
              <v-col cols="6">
                <label class="field-label">Инициатор</label>
                <v-select
                    v-model="salesStore.leaseForm.initiator"
                    :items="getFilteredItems('initiator', salesStore.saleInitiatorsForSelect)"
                    item-text="text"
                    item-value="value"
                    dense
                    outlined
                    hide-details="auto"
                    clearable
                    @click:clear="handleLeaseInitiatorClear"
                >
                  <template #prepend-item>
                    <SelectSearchField filter-name="initiator" />
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6">
                <label class="field-label"
                >Клиентский менеджер <span class="required">*</span></label
                >
                <v-select
                    v-model="salesStore.leaseForm.clientManager"
                    :items="getFilteredItems('clientManager', salesStore.clientManagersForSelect)"
                    item-text="text"
                    item-value="value"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="requiredRules"
                    clearable
                    @click:clear="handleClientManagerClear"
                >
                  <template #prepend-item>
                    <SelectSearchField filter-name="clientManager" />
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6">
                <label class="field-label">Руководитель группы</label>
                <v-text-field
                    :value="getGroupLeaderDisplayName()"
                    dense
                    outlined
                    hide-details="auto"
                    readonly
                    placeholder="Выберите клиентского менеджера"
                    :class="{ 'readonly-field': true }"
                />
              </v-col>

              <v-col cols="6">
                <label class="field-label">Номер проекта <span class="required">*</span></label>
                <v-text-field
                    v-model="salesStore.leaseForm.projectNumber"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="projectNumberValidationRules"
                    placeholder="Введите номер проекта"
                />
              </v-col>

              <v-col cols="6">
                <label class="field-label">Договор <span class="required">*</span></label>
                <v-text-field
                    v-model="salesStore.leaseForm.leaseContract"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="contractValidationRules"
                    placeholder="Введите номер договора"
                />
              </v-col>
            </template>

            <v-col cols="6">
              <label class="field-label">Источник <span class="required">*</span></label>
              <v-select
                  v-model="salesStore.generalForm.source"
                  :items="salesStore.sourcesForSelect"
                  item-text="text"
                  item-value="value"
                  dense
                  outlined
                  hide-details="auto"
                  :rules="requiredRules"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label"
              >Пояснение к источнику
                <span v-if="salesStore.generalForm.source === 'other'" class="required"
                >*</span
                ></label
              >

              <v-text-field
                  v-model.trim="salesStore.generalForm.sourceComment"
                  :placeholder="
                  salesStore.generalForm.source === 'other'
                    ? 'Введите пояснение'
                    : 'Дополнительная информация (необязательно)'
                "
                  :rules="sourceCommentValidationRules"
                  dense
                  outlined
                  hide-details="auto"
              />
            </v-col>

            <v-col cols="12">
              <RealizationClientSearchInput
                  v-model="searchedBuyerName"
                  @buyer-selected="onBuyerSelected"
                  @clear="onBuyerSearchClear"
              />
              <div class="text-caption grey--text mt-1">
                * Поля ИНН, Покупатель, Телефон и Email заполняются автоматически при выборе из поиска
              </div>
            </v-col>

            <v-col cols="6">
              <label class="field-label">ИНН покупателя</label>
              <v-text-field
                  v-model="salesStore.generalForm.buyerInn"
                  dense
                  outlined
                  hide-details="auto"
                  :rules="innValidationRules"
                  :readonly="true"
                  :class="{ 'readonly-field': true }"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label">Покупатель <span class="required">*</span></label>
              <v-text-field
                  v-model="salesStore.generalForm.buyer"
                  dense
                  outlined
                  hide-details="auto"
                  :rules="buyerValidationRules"
                  :readonly="true"
                  :class="{ 'readonly-field': true }"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label">Телефон покупателя</label>
              <v-text-field 
                v-model="salesStore.generalForm.buyerPhone"
                dense
                outlined
                hide-details="auto"
                :readonly="true"
                :class="{ 'readonly-field': true }"
              />
            </v-col>

            <v-col cols="6">
              <label class="field-label">Email покупателя</label>
              <v-text-field
                  v-model="salesStore.generalForm.buyerEmail"
                  dense
                  outlined
                  hide-details="auto"
                  :readonly="true"
                  :class="{ 'readonly-field': true }"
              />
            </v-col>
          </v-row>
        </v-form>

        <RealizationCreateClient
            v-model="showCreateClientDialog"
            @buyer-created="onBuyerCreatedFromDialog"
            @cancel="onCreateClientCancel"
        />
      </v-card-text>

      <v-card-actions class="pa-4">
        <v-btn text @click="handleCloseFormDialog">Отменить</v-btn>
        <v-btn color="primary" @click="openCreateClientDialog">
          <v-icon left>mdi-plus</v-icon>
          Создать покупателя
        </v-btn>
        <v-spacer />
        <v-btn v-if="!isEditMode" color="primary" @click="saveSale" :disabled="!formValid">
          Сохранить
        </v-btn>
        <v-btn
            v-if="isEditMode && salesStore.hasSaleData"
            @click="confirmSale"
            :disabled="!formValid"
            class="ml-2"
        >
          Подтвердить сделку
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref, watch, provide } from 'vue';
import { useCharacteristicsStore } from '@/Domains/StockDetails/Stores/characteristics';
import { useFeatures } from '@/composables/useFeatures';
import RealizationClientSearchInput from '@/Domains/StockDetails/Components/Realization/RealizationClientSearchInput/RealizationClientSearchInput.vue';
import RealizationCreateClient from './RealizationCreate/RealizationCreateClient.vue';
import { useSalesStore } from '@/Domains/StockDetails/Stores/Realization/realizationSalesStore';
import {
  SALE_TYPES,
  SALE_TYPE_DISPLAY_NAMES,
} from '@/Domains/StockDetails/Constants/realizationSaleConstants';
import { useSaleForm } from '@/Domains/StockDetails/Composables/Realization/useRealizationSaleForm';
import { useBuyerSelection } from '@/Domains/StockDetails/Composables/Realization/useRealizationClientSelection';
import { useSaleValidation } from '@/Domains/StockDetails/Composables/Realization/useRealizationSaleValidation';
import { SelectSearchService } from '@/components/ui/Searchbar/SelectSearchService';
import SelectSearchField from '@/components/ui/Searchbar/SelectSearch.vue';
import { formatter } from '@/utils/FormatterService';
import { useRealizationModal } from '@/Domains/StockDetails/Composables/Realization/useRealizationModal';
import PriceField from '@/Domains/StockDetails/Components/Realization/PriceField.vue';

const { modalState, closeCreateDialog, closeEditDialog } = useRealizationModal();

const salesStore = useSalesStore();

const {
  showFormDialog,
  selectedSaleType,
  currentFormType,
  isEditMode,
  formRef,
  formValid,
  openEditSaleDialog: openEditSaleDialogComposable,
  proceedWithSaleCreation,
  closeFormDialog,
  saveSale: saveSaleComposable,
  confirmSale: confirmSaleComposable,
} = useSaleForm();

const {
  searchedBuyerName,
  onBuyerSelected,
  onBuyerSearchClear,
  hasValidClient,
  showCreateClientDialog,
} = useBuyerSelection();

const {
  requiredRules,
  innValidationRules,
  buyerValidationRules,
  sourceCommentValidationRules,
  contractValidationRules,
  projectNumberValidationRules,
} = useSaleValidation();


// Состояние валидации цены
const isPriceValid = ref(false);

// Обработчики для PriceField
const onPriceUpdate = (value: number | null) => {
  salesStore.generalForm.realizationPrice = value;
};

const onPriceValidationChange = (isValid: boolean, value: number | null) => {
  isPriceValid.value = isValid;
};

const { proxy } = getCurrentInstance();
const route = proxy.$route;

const { isEnabled } = useFeatures();
const isEditModeEnabled = isEnabled('EDIT_MODE').value;
const operationResolver = ref<((value: boolean) => void) | null>(null);

const store = useCharacteristicsStore();

const isDataLoaded = ref(false);

const loadRequiredData = async () => {
  if (isDataLoaded.value) return;

  try {
    await Promise.all([
      salesStore.loadSaleInitiators(),
      salesStore.loadClientManagers(),
      salesStore.loadGroupManagers(),
      salesStore.loadSources(),
    ]);

    isDataLoaded.value = true;
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }
};

const onBuyerCreatedFromDialog = createdBuyer => {
  onBuyerSelected(createdBuyer);
  showCreateClientDialog.value = false;
};

const openCreateDialog = async (type: string): Promise<boolean> => {
  return new Promise(async resolve => {
    await loadRequiredData();

    salesStore.resetForms();
    selectedSaleType.value = type;
    operationResolver.value = resolve;
    proceedWithSaleCreation();
  });
};

const getFormattedDate = (dateString: string | null): string => {
  return formatter.formatDate(dateString, false, '');
};

const onCreateClientCancel = () => {
  showCreateClientDialog.value = false;
};

const userSelectSearchService = new SelectSearchService([
  'saleInitiator',
  'clientManager',
  'groupManager',
  'initiator',
]);
const userSearchValues = userSelectSearchService.getSearchValues();

provide('searchService', userSelectSearchService);
provide('searchValues', userSearchValues);

const getFilteredItems = (filterName: string, items: any[]) => {
  const searchQuery = userSearchValues[filterName]?.toLowerCase() || '';

  if (!searchQuery) return items;

  return items.filter(item => {
    const itemText = (item.text || '').toLowerCase();
    return itemText.includes(searchQuery);
  });
};

const saleTypes = SALE_TYPES;

const dateMenu = ref(false);

const clearDate = () => {
  salesStore.generalForm.realizationDate = '';
  dateMenu.value = false;
};

const openCreateClientDialog = () => {
  showCreateClientDialog.value = true;
};

const itemId = computed(() => (route.query.uid as string) || '');

const getSaleTypeDisplayName = (typeCode: string): string => {
  return SALE_TYPE_DISPLAY_NAMES[typeCode as keyof typeof SALE_TYPE_DISPLAY_NAMES] || typeCode;
};

const getGroupLeaderDisplayName = (): string => {
  if (!salesStore.leaseForm.clientManager) {
    return '';
  }

  const selectedManager = salesStore.clientManagers.find(
      manager => manager.id === salesStore.leaseForm.clientManager
  );
  return selectedManager?.groupLeader?.employee_display || 'Руководитель не назначен';
};

const openEditSaleDialog = async (): Promise<boolean> => {
  return new Promise(async resolve => {
    try {
      await loadRequiredData();

      searchedBuyerName.value = '';
      onBuyerSearchClear();
      operationResolver.value = resolve;
      await openEditSaleDialogComposable(itemId.value);
    } catch (error) {
      resolve(false);
    }
  });
};

const handleCloseFormDialog = () => {
  if (operationResolver.value) {
    operationResolver.value(false);
    operationResolver.value = null;
  }

  if (modalState.isCreateDialogOpen) {
    closeCreateDialog(false);
  }
  if (modalState.isEditDialogOpen) {
    closeEditDialog(false);
  }

  closeFormDialog();
};

const saveSale = async () => {
  try {
    const result = await saveSaleComposable(itemId.value, hasValidClient());

    if (operationResolver.value) {
      operationResolver.value(result);
      operationResolver.value = null;
    }

    if (modalState.isCreateDialogOpen) {
      closeCreateDialog(result);
    }
  } catch (error) {
    if (operationResolver.value) {
      operationResolver.value(false);
      operationResolver.value = null;
    }

    if (modalState.isCreateDialogOpen) {
      closeCreateDialog(false);
    }
  }
};

const handleLeaseInitiatorClear = () => {
  salesStore.leaseForm.initiator = null;
  userSelectSearchService.clearSearch('initiator');
};

const handleMoneyInitiatorClear = () => {
  salesStore.moneyForm.initiator = null;
  userSelectSearchService.clearSearch('initiator');
};

const handleClientManagerClear = () => {
  salesStore.leaseForm.clientManager = null;
  salesStore.leaseForm.groupManager = null;
  userSelectSearchService.clearSearch('clientManager');
};

const confirmSale = async () => {
  try {
    const result = await confirmSaleComposable(itemId.value);
    if (operationResolver.value) {
      operationResolver.value(result);
      operationResolver.value = null;
    }

    if (modalState.isEditDialogOpen) {
      closeEditDialog(result);
    }
  } catch (error) {
    if (operationResolver.value) {
      operationResolver.value(false);
      operationResolver.value = null;
    }

    if (modalState.isEditDialogOpen) {
      closeEditDialog(false);
    }
  }
};

watch(
    () => salesStore.leaseForm.clientManager,
    newClientManagerUid => {
      if (newClientManagerUid) {
        const selectedManager = salesStore.clientManagers.find(
            manager => manager.id === newClientManagerUid
        );

        if (selectedManager?.groupLeader?.uid) {
          salesStore.leaseForm.groupManager = selectedManager.groupLeader.uid;
        } else {
          salesStore.leaseForm.groupManager = null;
        }
      } else {
        salesStore.leaseForm.groupManager = null;
      }
    }
);

watch(
    () => showFormDialog.value,
    newValue => {
      if (!newValue) {
        showCreateClientDialog.value = false;
      }
    }
);

watch(
    () => modalState.isCreateDialogOpen,
    newValue => {
      if (newValue && modalState.createSaleType) {
        openCreateDialog(modalState.createSaleType);
      }
    }
);

watch(
    () => modalState.isEditDialogOpen,
    newValue => {
      if (newValue) {
        openEditSaleDialog();
      }
    }
);

const formResetKey = ref(0);

watch(() => showFormDialog.value, (newValue) => {
  if (newValue) {
    formResetKey.value++; 
  }
});
</script>

<style lang="sass" scoped>
@import 'styles/realization.sass'
</style>