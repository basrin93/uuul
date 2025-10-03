<template>
  <div>
    <!-- Snackbar для уведомлений -->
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

    <v-expand-transition>
      <v-card v-if="isVisible" class="mt-4" outlined>
        <v-card-title class="pa-4 text-h6">
          <v-icon left color="primary">mdi-account-plus</v-icon>
          Создать нового покупателя
          <v-spacer />
          <v-btn icon small @click="cancel">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="pa-4">
          <v-form ref="formRef" v-model="formValid">
            <ClientTypeSelector v-model="buyerType" />

            <InnSearchComponent
              :buyer-type="buyerType"
              v-model="enteredInn"
              @search-completed="onInnSearchCompleted"
              @search-reset="onInnSearchReset"
            />

            <template v-if="showDataForm">
              <v-row>
                <v-col
                  :cols="
                    buyerType === 'non_resident' ||
                    buyerType === 'legal_entity' ||
                    buyerType === 'sole_proprietor'
                      ? 6
                      : 12
                  "
                >
                  <label class="field-label">
                    {{ getNameFieldLabel() }}
                    <span class="required">*</span>
                  </label>
                  <v-text-field
                    v-model="formData.fullName"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="requiredRules"
                    :readonly="!!foundData"
                    :class="{ 'readonly-field': !!foundData }"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'non_resident'">
                  <label class="field-label"> (ИНН, РНН, УНП, УНН и пр.) </label>
                  <v-text-field
                    v-model="formData.inn"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="nonResidentInnValidationRules"
                    placeholder="Введите налоговый номер нерезидента (ИНН, РНН, УНП, УНН и пр.)"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'legal_entity'">
                  <label class="field-label">Дата создания</label>
                  <v-text-field
                    :value="getFormattedBirthDate(formData.birthDate)"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'sole_proprietor'">
                  <label class="field-label">ИНН</label>
                  <v-text-field
                    v-model="formData.inn"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>
              </v-row>

              <v-row v-if="buyerType === 'legal_entity'">
                <v-col cols="6">
                  <label class="field-label">Краткое наименование</label>
                  <v-text-field
                    v-model="formData.shortName"
                    dense
                    outlined
                    hide-details="auto"
                    :readonly="!!foundData"
                    :class="{ 'readonly-field': !!foundData }"
                  />
                </v-col>
                <v-col cols="6">
                  <label class="field-label">Организационная форма</label>
                  <v-text-field
                    v-model="formData.organizationForm"
                    dense
                    outlined
                    hide-details="auto"
                    :readonly="!!foundData"
                    :class="{ 'readonly-field': !!foundData }"
                  />
                </v-col>
              </v-row>

              <v-row v-if="foundData">
                <v-col cols="6" v-if="buyerType === 'legal_entity'">
                  <label class="field-label">ОГРН</label>
                  <v-text-field
                    v-model="formData.ogrn"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'legal_entity'">
                  <label class="field-label">КПП</label>
                  <v-text-field
                    v-model="formData.kpp"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'legal_entity'">
                  <label class="field-label">ИНН</label>
                  <v-text-field
                    v-model="formData.inn"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>

                <v-col cols="6" v-if="buyerType === 'sole_proprietor'">
                  <label class="field-label">ОГРНИП</label>
                  <v-text-field
                    v-model="formData.ogrn"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>

                <v-col
                  cols="6"
                  v-if="
                    foundData && (buyerType === 'sole_proprietor' || buyerType === 'individual')
                  "
                >
                  <label class="field-label">
                    {{ buyerType === 'individual' ? 'Дата рождения' : 'Дата создания' }}
                  </label>
                  <v-text-field
                    :value="getFormattedBirthDate(formData.birthDate)"
                    dense
                    outlined
                    readonly
                    hide-details
                    class="readonly-field"
                  />
                </v-col>
              </v-row>

              <v-row
                v-if="!foundData && (buyerType === 'individual' || buyerType === 'sole_proprietor')"
              >
                <v-col cols="6">
                  <label class="field-label">
                    {{ buyerType === 'individual' ? 'Дата рождения' : 'Дата создания' }}
                  </label>
                  <v-menu
                    v-model="birthDateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                    max-width="290px"
                  >
                    <template v-slot:activator="{ on }">
                      <v-text-field
                        :value="getFormattedBirthDate(formData.birthDate)"
                        dense
                        outlined
                        hide-details="auto"
                        readonly
                        :placeholder="
                          buyerType === 'individual'
                            ? 'Выберите дату рождения'
                            : 'Выберите дату создания'
                        "
                        prepend-inner-icon="mdi-calendar"
                        v-on="on"
                        clearable
                        @click:clear="clearBirthDate"
                      />
                    </template>

                    <v-date-picker
                      v-model="formData.birthDate"
                      @input="birthDateMenu = false"
                      locale="ru"
                      :first-day-of-week="1"
                      color="primary"
                      :max="new Date().toISOString().split('T')[0]"
                    />
                  </v-menu>
                </v-col>

                <v-col cols="6" v-if="buyerType === 'individual'">
                  <label class="field-label">ИНН</label>
                  <v-text-field
                    v-model="formData.inn"
                    dense
                    outlined
                    hide-details="auto"
                    :rules="individualInnValidationRules"
                    placeholder="Введите ИНН (необязательно)"
                    :maxlength="12"
                    @keypress="filterNumericInputForForm"
                    @paste="onInnPasteForForm"
                  />
                </v-col>
              </v-row>

              <!-- Контактная информация -->
              <v-row>
                <v-col cols="12">
                  <v-divider class="my-2" />
                  <h4 class="text-subtitle-1 mb-3">Контактная информация</h4>
                </v-col>
              </v-row>

              <v-row>
                <v-col cols="6">
                  <label class="field-label">
                    Основной телефон
                  </label>
                  <v-text-field
                    v-model="formData.mainPhone"
                    dense
                    outlined
                    hide-details="auto"                    
                    :rules="phoneValidationRules"
                    placeholder="Введите телефон"
                    @keypress="filterPhoneInput"
                  />
                </v-col>

                <v-col cols="6">
                  <label class="field-label">Основной Email</label>
                  <v-text-field
                    v-model="formData.mainEmail"
                    dense
                    outlined
                    hide-details="auto"
                    placeholder="example@company.ru"
                    :rules="emailRules"
                  />
                </v-col>
              </v-row>

              <v-row>
                <v-col cols="12">
                  <div class="d-flex align-center mb-2">
                    <label class="field-label ma-0">Дополнительные телефоны</label>
                    <v-spacer />
                    <v-btn
                      color="primary"
                      icon
                      small
                      @click="addAdditionalPhone"
                      :disabled="formData.additionalPhones.length >= 5"
                    >
                      <v-icon>mdi-plus</v-icon>
                    </v-btn>
                  </div>

                  <div
                    v-for="(phone, index) in formData.additionalPhones"
                    :key="index"
                    class="d-flex mb-2"
                  >
                    <v-text-field
                      v-model="formData.additionalPhones[index]"
                      dense
                      outlined
                      hide-details="auto"
                      :placeholder="`Телефон ${index + 2}`"
                      :rules="phoneValidationRules"
                      @keypress="filterPhoneInput"
                      class="mr-2"
                    />
                    <v-btn color="error" icon small @click="removeAdditionalPhone(index)">
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </div>
                </v-col>
              </v-row>

              <v-row>
                <v-col cols="12">
                  <div class="d-flex align-center mb-2">
                    <label class="field-label ma-0">Дополнительные Email'ы</label>
                    <v-spacer />
                    <v-btn
                      color="primary"
                      icon
                      small
                      @click="addAdditionalEmail"
                      :disabled="formData.additionalEmails.length >= 5"
                    >
                      <v-icon>mdi-plus</v-icon>
                    </v-btn>
                  </div>

                  <div
                    v-for="(email, index) in formData.additionalEmails"
                    :key="index"
                    class="d-flex mb-2"
                  >
                    <v-text-field
                      v-model="formData.additionalEmails[index]"
                      dense
                      outlined
                      hide-details="auto"
                      :placeholder="`Email ${index + 2}`"
                      :rules="emailRules"
                      class="mr-2"
                    />
                    <v-btn color="error" icon small @click="removeAdditionalEmail(index)">
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </template>
          </v-form>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-btn text @click="cancel">Отменить</v-btn>
          <v-spacer />
          <v-btn
            color="primary"
            :disabled="!canSave"
            :loading="isCreatingClient"
            @click="saveBuyer"
          >
            <span v-if="isCreatingClient">
              {{
                buyerType === 'individual'
                  ? 'Создание физ. лица...'
                  : buyerType === 'non_resident'
                    ? 'Создание нерезидента...'
                    : 'Создание клиента...'
              }}
            </span>
            <span v-else>
              {{
                buyerType === 'individual'
                  ? 'Создать физ. лицо'
                  : buyerType === 'non_resident'
                    ? 'Создать нерезидента'
                    : 'Создать покупателя'
              }}
            </span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-expand-transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';
import { formatter } from '@/utils/FormatterService';
import { useClientCreation } from '@/Domains/StockDetails/Composables/Client/useClientCreation';
import { useNotifications } from '@/common/useNotifications';
import ClientTypeSelector from '@/Domains/StockDetails/Components/Realization/RealizationCreate/RealizationCreateComponents/ClientTypeSelector.vue';
import InnSearchComponent from '@/Domains/StockDetails/Components/Realization/RealizationCreate/RealizationCreateComponents/InnSearchComponent.vue';

const props = defineProps({
  value: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['input', 'buyer-created', 'cancel']);
const clientStore = useClientSearchStore();

const { createClient, clearState } = useClientCreation();

const {
  showNotification,
  notificationMessage,
  notificationColor,
  showErrorNotification,
  showSuccessNotification,
  showWarningNotification,
  hideNotification,
} = useNotifications();

const isVisible = computed(() => props.value);
const buyerType = ref('');
const formValid = ref(false);
const formRef = ref(null);
const birthDateMenu = ref(false);
const enteredInn = ref('');

const formData = ref({
  fullName: '',
  shortName: '',
  organizationForm: '',
  birthDate: '',
  ogrn: '',
  inn: '',
  kpp: '',
  mainPhone: '',
  additionalPhones: [],
  mainEmail: '',
  additionalEmails: [],
});

const phoneValidationRules = [
  v => {
    if (!v || v.trim() === '') return true;
    
    if (v.length > 25) {
      return 'Максимальная длина: 25 символов';
    }
    
    return true;
  }
];

const emailRules = [
  v => {
    if (!v || v.trim() === '') return true; 
    
    if (v.length > 255) {
      return 'Максимальная длина email: 255 символов';
    }
    
    const emailPattern = /^[A-Za-z0-9.\-_]+@[A-Za-z0-9.\-_]+\.[A-Za-z0-9.\-_]+$/;
    if (!emailPattern.test(v)) {
      return 'Email не валиден';
    }
    
    return true;
  }
];

const nonResidentInnValidationRules = [
  v => {
    if (!v || v.trim() === '') return true; 
    
    if (v.length > 50) {
      return 'Максимальная длина: 50 символов';
    }
    
    return true;
  }
];

const filterPhoneInput = (e) => {
  const char = String.fromCharCode(e.keyCode || e.charCode);
  
  if (!/^[0-9]$/.test(char)) {
    e.preventDefault();
  }
};

const addAdditionalPhone = () => {
  if (formData.value.additionalPhones.length < 5) {
    formData.value.additionalPhones.push('');
  }
};

const removeAdditionalPhone = index => {
  formData.value.additionalPhones.splice(index, 1);
};

const addAdditionalEmail = () => {
  if (formData.value.additionalEmails.length < 5) {
    formData.value.additionalEmails.push('');
  }
};

const removeAdditionalEmail = index => {
  formData.value.additionalEmails.splice(index, 1);
};

const onInnSearchCompleted = result => {
  formData.value = {
    fullName: '',
    shortName: '',
    organizationForm: '',
    birthDate: '',
    ogrn: '',
    inn: '',
    kpp: '',
    mainPhone: '',
    additionalPhones: [],
    mainEmail: '',
    additionalEmails: [],
  };

  formData.value.fullName = result.full_name || '';
  formData.value.shortName = result.short_name || '';
  formData.value.inn = result.inn || '';
  formData.value.ogrn = result.ogrn || '';
  
  if (result.phones && result.phones.length > 0) {
    const mainPhone = result.phones.find(p => p.is_main) || result.phones[0];
    if (mainPhone) {
      formData.value.mainPhone = mainPhone.phone || '';
    }

    formData.value.additionalPhones = result.phones
      .filter(p => !p.is_main)
      .map(p => p.phone)
      .filter(phone => phone && phone.trim() !== '')
  } 

  if (result.emails && result.emails.length > 0) {
    const mainEmail = result.emails.find(e => e.is_main) || result.emails[0];
    if (mainEmail) {
      formData.value.mainEmail = mainEmail.email || '';
    }

    formData.value.additionalEmails = result.emails
      .filter(e => !e.is_main)
      .map(e => e.email)
      .filter(email => email && email.trim() !== '');
  } 

  if (result.registration_date) {
      formData.value.birthDate = new Date(result.registration_date).toISOString().split('T')[0];
    }

  if (buyerType.value === 'legal_entity') {
    formData.value.organizationForm = result.organization_form  || '';
    formData.value.kpp = result.kpp || '';
  } else if (buyerType.value === 'sole_proprietor') {
    formData.value.kpp = '';
  }
};

const onInnSearchReset = () => {};

const isCreatingClient = computed(() => {
  if (buyerType.value === 'individual') {
    return clientStore.isIndividualClientCreating;
  } else if (buyerType.value === 'non_resident') {
    return clientStore.isNonResidentClientCreating;
  } else {
    return clientStore.isClientCreating;
  }
});

const individualInnValidationRules = computed(() => [
  v => {
    if (!v || v.trim() === '') return true;
    const onlyDigits = /^\d+$/.test(v);
    if (!onlyDigits) return 'ИНН должен содержать только цифры';
    if (v.length !== 12) {
      return 'ИНН должен содержать 12 цифр';
    }
    return true;
  },
]);

const requiredRules = computed(() => {
  const baseRules = [v => !!v || 'Обязательное поле'];
  
  if (buyerType.value === 'sole_proprietor' || buyerType.value === 'legal_entity') {
    return baseRules;
  }

  return [
    ...baseRules,
    v => {
      if (!v) return true;
      
      if (v.length > 255) {
        return 'Максимальная длина: 255 символов';
      }
      
      return true;
    }
  ];
});

const getNameFieldLabel = () => {
  switch (buyerType.value) {
    case 'individual':
      return 'ФИО';
    case 'sole_proprietor':
      return 'ФИО предпринимателя';
    case 'legal_entity':
      return 'Полное наименование организации';
    case 'non_resident':
      return 'Наименование нерезидента';
    default:
      return 'Наименование';
  }
};

const foundData = computed(() => {
  const data = clientStore.foundClientByInn;
  return data && data.source !== 'NotFound' ? data : null;
});

const needsInnSearch = computed(
  () => buyerType.value === 'legal_entity' || buyerType.value === 'sole_proprietor'
);

const showDataForm = computed(() => {
  if (buyerType.value === 'individual' || buyerType.value === 'non_resident') {
    return true;
  }
  if (needsInnSearch.value) {
    return !!foundData.value;
  }
  return false;
});

const onInnPasteForForm = e => {
  e.preventDefault();
  const pastedText = (e.clipboardData || window.clipboardData).getData('text');
  const cleanedText = pastedText.replace(/\D/g, '');
  const maxLength = 12;
  const finalText = cleanedText.slice(0, maxLength);
  formData.value.inn = finalText;
};

const canSave = computed(() => {
  if (!formValid.value) return false;
  if (!formData.value.fullName) return false;
  if (isCreatingClient.value) return false;
  if (buyerType.value === 'individual' || buyerType.value === 'non_resident') {
    return true;
  }
  return !!foundData.value;
});

const filterNumericInputForForm = e => {
  const char = String.fromCharCode(e.keyCode || e.charCode);
  if (!/^[0-9]$/.test(char)) {
    e.preventDefault();
  }
  const currentLength = formData.value.inn.replace(/\D/g, '').length;
  const maxLength = 12;
  if (currentLength >= maxLength) {
    e.preventDefault();
  }
};

const getFormattedBirthDate = date => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('ru-RU');
};

const clearBirthDate = () => {
  formData.value.birthDate = '';
};

const saveBuyer = async () => {
  await createClient(buyerType.value, formData.value, foundData.value, emit, {
    onSuccess: showSuccessNotification,
    onError: showErrorNotification,
    onWarning: showWarningNotification,
  });
};

const cancel = () => {
  clearState();
  emit('input', false);
  emit('cancel');
};

watch(buyerType, (newType, oldType) => {
  if (oldType) {
    enteredInn.value = '';
  }
  clientStore.clearInnSearch();
  clearState();
  formData.value = {
    fullName: '',
    shortName: '',
    organizationForm: '',
    birthDate: '',
    ogrn: '',
    inn: '',
    kpp: '',
    mainPhone: '',
    additionalPhones: [],
    mainEmail: '',
    additionalEmails: [],
  };
});

watch(
  () => props.value,
  newValue => {
    if (newValue) {
      const savedInn = clientStore.searchedInnForAutofill;
      
      if (savedInn) {
        if (savedInn.length === 10) {
          buyerType.value = 'legal_entity';
        } else if (savedInn.length === 12) {
          buyerType.value = 'sole_proprietor';
        }
        
        enteredInn.value = savedInn;
        clientStore.clearSavedInn();
      } 
    } else if (!newValue) {
      buyerType.value = '';
      enteredInn.value = '';
      clientStore.clearInnSearch();
      clearState();
      formData.value = {
        fullName: '',
        shortName: '',
        organizationForm: '',
        birthDate: '',
        ogrn: '',
        inn: '',
        kpp: '',
        mainPhone: '',
        additionalPhones: [],
        mainEmail: '',
        additionalEmails: [],
      };
      if (formRef.value) {
        formRef.value.resetValidation();
      }
    }
  }
);
</script>

<style lang="sass" scoped>
.field-label
  display: block
  font-size: 14px
  color: rgba(0, 0, 0, 0.6)
  margin-bottom: 8px
  font-weight: 400

  .required
    color: #f44336

.readonly-field
  background-color: #f8f9fa

  :deep(.v-field__input)
    color: #495057 !important
    font-weight: 500

.ma-0
  margin: 0 !important
</style>
