/**
 * Функция для очистки числовых значений от единиц измерения и других символов
 */
export function cleanNumericValue(value: any): number | null {
  const result = parseFloat(value);
  if (value === Infinity || value === -Infinity) return null;
  return isNaN(result) ? null : result;
}
