<template>
  <div>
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
          :value="contacts.mainPhone"
          @input="updateMainPhone"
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
          :value="contacts.mainEmail"
          @input="updateMainEmail"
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
            :disabled="contacts.additionalPhones.length >= 5"
          >
            <v-icon>mdi-plus</v-icon>
          </v-btn>
        </div>

        <div v-for="(phone, index) in contacts.additionalPhones" :key="index" class="d-flex mb-2">
          <v-text-field
            :value="phone"
            @input="updateAdditionalPhone(index, $event)"
            dense
            outlined
            hide-details="auto"
            :placeholder="
              buyerType === 'non_resident'
                ? `+XXXXXXXXXX телефон ${index + 2}`
                : `Телефон ${index + 2}`
            "
            :rules="additionalPhoneValidationRules"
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
            :disabled="contacts.additionalEmails.length >= 5"
          >
            <v-icon>mdi-plus</v-icon>
          </v-btn>
        </div>

        <div v-for="(email, index) in contacts.additionalEmails" :key="index" class="d-flex mb-2">
          <v-text-field
            :value="email"
            @input="updateAdditionalEmail(index, $event)"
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
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  contacts: {
    type: Object,
    required: true,
  },
  buyerType: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:contacts']);

const phoneValidationRules = [
  v => {
    if (!v || v.trim() === '') return true; // Не обязательное поле
    
    // Проверяем, что только цифры
    const onlyDigits = /^[0-9]+$/.test(v);
    if (!onlyDigits) {
      return 'Допускаются только цифры';
    }
    
    // Проверяем длину (до 25 символов)
    if (v.length > 25) {
      return 'Максимальная длина: 25 символов';
    }
    
    return true;
  }
];

const additionalPhoneValidationRules = [
  v => {
    if (!v || v.trim() === '') return true;
    
    const onlyDigits = /^[0-9]+$/.test(v);
    if (!onlyDigits) {
      return 'Допускаются только цифры';
    }
    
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

const filterPhoneInput = (e) => {
  const char = String.fromCharCode(e.keyCode || e.charCode);
  
  // Разрешаем только цифры
  if (!/^[0-9]$/.test(char)) {
    e.preventDefault();
  }
  
  // Проверяем максимальную длину
  const currentValue = e.target.value;
  if (currentValue.length >= 25) {
    e.preventDefault();
  }
};

const updateMainPhone = value => {
  const updatedContacts = { ...props.contacts, mainPhone: value };
  emit('update:contacts', updatedContacts);
};

const updateMainEmail = value => {
  const updatedContacts = { ...props.contacts, mainEmail: value };
  emit('update:contacts', updatedContacts);
};

const updateAdditionalPhone = (index, value) => {
  const newPhones = [...props.contacts.additionalPhones];
  newPhones[index] = value;
  const updatedContacts = { ...props.contacts, additionalPhones: newPhones };
  emit('update:contacts', updatedContacts);
};

const updateAdditionalEmail = (index, value) => {
  const newEmails = [...props.contacts.additionalEmails];
  newEmails[index] = value;
  const updatedContacts = { ...props.contacts, additionalEmails: newEmails };
  emit('update:contacts', updatedContacts);
};

const addAdditionalPhone = () => {
  if (props.contacts.additionalPhones.length < 5) {
    const newPhones = [...props.contacts.additionalPhones, ''];
    const updatedContacts = { ...props.contacts, additionalPhones: newPhones };
    emit('update:contacts', updatedContacts);
  }
};

const removeAdditionalPhone = index => {
  const newPhones = [...props.contacts.additionalPhones];
  newPhones.splice(index, 1);
  const updatedContacts = { ...props.contacts, additionalPhones: newPhones };
  emit('update:contacts', updatedContacts);
};

const addAdditionalEmail = () => {
  if (props.contacts.additionalEmails.length < 5) {
    const newEmails = [...props.contacts.additionalEmails, ''];
    const updatedContacts = { ...props.contacts, additionalEmails: newEmails };
    emit('update:contacts', updatedContacts);
  }
};

const removeAdditionalEmail = index => {
  const newEmails = [...props.contacts.additionalEmails];
  newEmails.splice(index, 1);
  const updatedContacts = { ...props.contacts, additionalEmails: newEmails };
  emit('update:contacts', updatedContacts);
};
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

.ma-0
  margin: 0 !important
</style>
