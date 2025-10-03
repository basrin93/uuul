/**
 * Функция для преобразования количества ключей
 */
export function mapKeysCountValue(keysCountValue: any): string | null {
  if (!keysCountValue) return null;

  // Простой маппинг для 3-х вариантов ключей
  switch (keysCountValue) {
    case 'Не применимо':
      return 'NONE';
    case '1 ключ':
      return 'ONE';
    case '2 ключа':
      return 'TWO';
    default:
      return null;
  }
}
