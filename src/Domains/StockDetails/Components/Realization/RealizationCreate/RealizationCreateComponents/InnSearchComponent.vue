<template>
  <div>
    <!-- Поле поиска по ИНН -->
    <v-row v-if="needsInnSearch">
      <v-col cols="8">
        <label class="field-label">ИНН <span class="required">*</span></label>
        <div class="d-flex align-start">
          <v-text-field
            v-model="localInn"
            dense
            outlined
            hide-details="auto"
            :rules="innValidationRules"
            placeholder="Введите ИНН"
            :maxlength="innMaxLength"
            :error="innHasError"
            :success="innIsValid"
            @input="onInnInput"
            @keypress="filterNumericInput"
            @paste="onInnPaste"
            class="mr-3"
            style="flex: 1"
          />

          <v-btn
            color="primary"
            :disabled="!canSearch || isSearching"
            @click="searchByInn"
            style="margin-top: 0px; height: 40px"
          >
            <v-icon left>mdi-magnify</v-icon>
            Найти
          </v-btn>
        </div>

        <!-- Подсказка с требуемым форматом -->
        <div class="text-caption mt-1 text--secondary">
          {{ innHint }}
        </div>
      </v-col>
    </v-row>

    <!-- Простая загрузка поиска -->
    <v-row v-if="isSearching">
      <v-col cols="12" class="text-center py-6">
        <v-progress-circular indeterminate color="primary" size="48" width="4" />
        <div class="mt-3 text-h6 text--secondary">Выполняется поиск...</div>
        <div class="text-caption text--secondary">
          Поиск в официальных реестрах может занять до 1 минуты
        </div>
      </v-col>
    </v-row>

    <!-- Сообщение об ошибке поиска -->
    <v-row v-if="innNotFound">
      <v-col cols="12">
        <v-alert outlined dense color="red" style="color: black !important">
          <strong>Организация не найдена</strong><br />
          {{ getNotFoundMessage() }}
        </v-alert>
      </v-col>
    </v-row>

    <!-- Сообщение об успешном поиске -->
    <v-row v-if="foundData">
      <v-col cols="12">
        <v-alert type="success" dense>
          <strong>Организация найдена!</strong><br />
          Данные автоматически заполнены из официальных реестров.
        </v-alert>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useClientSearchStore } from '@/Domains/StockDetails/Stores/Client/clientsStore';

const props = defineProps({
  buyerType: {
    type: String,
    default: '',
  },
  value: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['input', 'search-completed', 'search-reset']);

const clientStore = useClientSearchStore();
const localInn = ref(props.value);

// Нужен ли поиск по ИНН
const needsInnSearch = computed(
  () => props.buyerType === 'legal_entity' || props.buyerType === 'sole_proprietor'
);

// Computed свойства на основе стора
const isSearching = computed(() => clientStore.isInnSearchLoading);
const innNotFound = computed(() => {
  const hasApiError = clientStore.innSearchError !== null;
  const foundButNotFound = clientStore.foundClientByInn?.source === 'NotFound';
  return hasApiError || foundButNotFound;
});
const foundData = computed(() => {
  const data = clientStore.foundClientByInn;
  return data && data.source !== 'NotFound' ? data : null;
});

// ===== ЛОГИКА ВАЛИДАЦИИ ИНН =====

// Требуемая длина ИНН в зависимости от типа клиента
const requiredInnLength = computed(() => {
  switch (props.buyerType) {
    case 'legal_entity':
      return 10;
    case 'sole_proprietor':
      return 12;
    default:
      return 0;
  }
});

// Максимальная длина поля ввода
const innMaxLength = computed(() => {
  return requiredInnLength.value || 12;
});

// Текущая длина введенного ИНН (только цифры)
const enteredInnLength = computed(() => {
  return localInn.value.replace(/\D/g, '').length;
});

// Проверка корректности длины ИНН
const innLengthIsValid = computed(() => {
  if (!props.buyerType || !needsInnSearch.value) return true;
  return enteredInnLength.value === requiredInnLength.value;
});

// Проверка есть ли ошибка в ИНН
const innHasError = computed(() => {
  if (!localInn.value) return false;
  return !innLengthIsValid.value;
});

// Проверка валиден ли ИНН
const innIsValid = computed(() => {
  if (!localInn.value) return false;
  return innLengthIsValid.value;
});

// Подсказка с требуемым форматом
const innHint = computed(() => {
  switch (props.buyerType) {
    case 'legal_entity':
      return '* Требуется 10 цифр для юридического лица';
    case 'sole_proprietor':
      return '* Требуется 12 цифр для индивидуального предпринимателя';
    default:
      return '';
  }
});

// Можно ли выполнять поиск
const canSearch = computed(() => {
  return localInn.value && innLengthIsValid.value;
});

// Правила валидации для поля поиска ИНН
const innValidationRules = computed(() => [
  v => !!v || 'Обязательное поле',
  v => {
    if (!v) return true;
    const onlyDigits = /^\d+$/.test(v);
    if (!onlyDigits) return 'ИНН должен содержать только цифры';

    const required = requiredInnLength.value;
    if (v.length !== required) {
      const typeText = props.buyerType === 'legal_entity' ? 'юридического лица' : 'ИП';
      return `ИНН ${typeText} должен содержать ${required} цифр`;
    }

    return true;
  },
]);

// Получить сообщение о том, что организация не найдена
const getNotFoundMessage = () => {
  const typeText = props.buyerType === 'legal_entity' ? 'Юридическое лицо' : 'ИП';
  return `${typeText} с ИНН "${localInn.value}" не зарегистрировано в официальных реестрах. Проверьте правильность ИНН.`;
};

// Фильтрация ввода - только цифры
const filterNumericInput = e => {
  const char = String.fromCharCode(e.keyCode || e.charCode);
  if (!/^[0-9]$/.test(char)) {
    e.preventDefault();
  }

  // Проверяем не превышает ли длина
  const currentLength = localInn.value.replace(/\D/g, '').length;
  const maxLength = requiredInnLength.value;
  if (currentLength >= maxLength) {
    e.preventDefault();
  }
};

const onInnPaste = e => {
  e.preventDefault();
  const pastedText = (e.clipboardData || window.clipboardData).getData('text');
  const cleanedText = pastedText.replace(/\D/g, ''); // Только цифры

  const maxLength = requiredInnLength.value;
  const finalText = cleanedText.slice(0, maxLength);
  localInn.value = finalText;
  emit('input', finalText);
  resetSearch(); // Сбрасываем поиск при изменении
};

// Обработка ввода ИНН
const onInnInput = value => {
  // Оставляем только цифры
  const cleanValue = value.replace(/\D/g, '');
  const maxLength = requiredInnLength.value;

  // Обрезаем до максимальной длины
  localInn.value = cleanValue.slice(0, maxLength);
  emit('input', localInn.value);

  // Сбрасываем поиск при изменении
  resetSearch();
};

// Поиск по ИНН
const searchByInn = async () => {
  try {
    console.log('🔍 Начинаем поиск по ИНН:', localInn.value);

    // Используем метод стора для реального API
    const result = await clientStore.searchClientByInn(localInn.value);

    if (result && result.source !== 'NotFound') {
      console.log('✅ Найден клиент по ИНН:', result);
      emit('search-completed', result);
    } else {
      console.log('❌ Клиент не найден по ИНН:', localInn.value);
    }
  } catch (error) {
    console.error('❌ Ошибка поиска по ИНН:', error);
  }
};

// Сброс поиска при изменении ИНН
const resetSearch = () => {
  clientStore.clearInnSearch();
  emit('search-reset');
};

// Синхронизация с родительским компонентом
watch(
  () => props.value,
  newValue => {
    localInn.value = newValue;
  }
);

// Сброс при смене типа покупателя
watch(
  () => props.buyerType,
  () => {
    localInn.value = '';
    emit('input', '');
    resetSearch();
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
</style>
