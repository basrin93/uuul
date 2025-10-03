export const phoneRule = (value: string): boolean | string => {
  // Пустое поле - валидно
  if (!value || value.trim() === '') {
    return true;
  }
  
  // Только цифры
  const onlyDigits = /^[0-9]+$/.test(value);
  if (!onlyDigits) {
    return 'Допускаются только цифры';
  }
  
  // Макс 25 символов
  if (value.length > 25) {
    return 'Максимальная длина: 25 символов';
  }
  
  return true;
};