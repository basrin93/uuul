/**
 * Функция для преобразования значения ограничений
 */
export function mapRestrictionsValue(restrictionsValue: any): boolean | null {
  if (restrictionsValue === null || restrictionsValue === undefined) return null;

  // Если уже boolean
  if (typeof restrictionsValue === 'boolean') {
    return restrictionsValue;
  }

  // Если строка
  if (typeof restrictionsValue === 'string') {
    const lowerValue = restrictionsValue.toLowerCase().trim();

    // Значения для TRUE (есть ограничения)
    if (
      lowerValue === 'да' ||
      lowerValue === 'есть' ||
      lowerValue === 'yes' ||
      lowerValue === 'true' ||
      lowerValue === '1'
    ) {
      return true;
    }
    // Значения для FALSE (нет ограничений)
    if (
      lowerValue === 'нет' ||
      lowerValue === 'no' ||
      lowerValue === 'false' ||
      lowerValue === '0'
    ) {
      return false;
    }
  }

  // Если число
  if (typeof restrictionsValue === 'number') {
    if (restrictionsValue === 1) return true;
    if (restrictionsValue === 0) return false;
  }

  return null;
}
