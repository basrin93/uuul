import { extend, setInteractionMode } from 'vee-validate';
import { required, max, min, email, numeric } from 'vee-validate/dist/rules';

// Настройка режима валидации
setInteractionMode('eager');

// Регистрация валидаторов с кастомными сообщениями на русском
extend('required', {
  ...required,
  message: 'Поле обязательно для заполнения'
});

extend('max', {
  ...max,
  message: 'Максимальная длина: {length} символов'
});

extend('min', {
  ...min,
  message: 'Минимальная длина: {length} символов'
});

extend('email', {
  ...email,
  message: 'Введите корректный email адрес'
});

extend('numeric', {
  ...numeric,
  message: 'Поле должно содержать только цифры'
});

// Кастомный валидатор для диапазона чисел
extend('between', {
  params: ['min', 'max'],
  validate(value: any, params: any) {
    const min = params.min || params[0];
    const max = params.max || params[1];
    
    const numValue = Number(value);
    return numValue >= min && numValue <= max;
  },
  message: 'Значение должно быть от {min} до {max}'
});

// Кастомный валидатор для цены
extend('price_range', {
  params: ['min', 'max'],
  validate(value: any, params: any) {
    if (!value) return true; 
    
    const min = params.min || params[0];
    const max = params.max || params[1];
    
    const cleanValue = String(value).replace(/[^\d]/g, '');
    if (!cleanValue) return false;
    
    const numValue = parseInt(cleanValue, 10);
    return numValue >= min && numValue <= max;
  },
  message: 'Цена должна быть от {min} до {max} рублей'
});

extend('required_if', {
  params: ['target', 'expectedValue'],
  validate(value: any, params: any) {
    const { target, expectedValue } = params;
    
    // Если target равен expectedValue, то поле обязательно
    if (target === expectedValue) {
      return !!(value && value.toString().trim());
    }
    
    return true;
  },
  message: 'Поле обязательно для заполнения'
});

extend('dynamic_placeholder', {
  params: ['condition', 'requiredText', 'optionalText'],
  validate() {
    return true; // Всегда проходит валидацию
  },
  message: '' // Без сообщения
});