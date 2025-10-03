/**
 * Утилиты для работы с текстом
 */

/**
 * Обрезает текст до указанной длины и добавляет многоточие
 * @param text - исходный текст
 * @param maxLength - максимальная длина
 * @param emptyText - текст для отображения при пустом значении
 * @returns обрезанный текст
 */
export const truncateText = (
  text: string | null | undefined,
  maxLength = 90,
  emptyText = '-'
): string => {
  if (!text || text.trim() === '') return emptyText;
  const cleanText = text.trim();
  if (cleanText.length <= maxLength) return cleanText;
  return cleanText.substring(0, maxLength) + '...';
};

/**
 * Проверяет, нужно ли показывать tooltip для текста
 * @param text - исходный текст
 * @param maxLength - максимальная длина
 * @returns true, если текст длиннее максимальной длины
 */
export const shouldShowTooltip = (text: string | null | undefined, maxLength = 90): boolean => {
  if (!text || text.trim() === '') return false;
  return text.trim().length > maxLength;
};

/**
 * Создает стили для контейнера с обрезанным текстом
 * @param maxWidth - максимальная ширина
 * @param minWidth - минимальная ширина
 * @param width - ширина
 * @returns объект стилей
 */
export const createTruncatedTextStyles = (
  maxWidth = '200px',
  minWidth = '200px',
  width = '200px'
) => ({
  maxWidth,
  minWidth,
  width,
  whiteSpace: 'nowrap' as const,
  overflow: 'hidden' as const,
  textOverflow: 'ellipsis' as const,
  display: 'block' as const,
});

/**
 * Очищает текст от лишних пробелов и переносов строк
 * @param text - исходный текст
 * @returns очищенный текст
 */
export const cleanText = (text: string | null | undefined): string => {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
};

/**
 * Форматирует комментарий для отображения в таблице
 * @param value - значение комментария
 * @param maxLength - максимальная длина для обрезки
 * @param emptyText - текст для пустых значений
 * @returns отформатированный комментарий
 */
export const formatComment = (
  value: string | null | undefined,
  maxLength: number = 50,
  emptyText: string = '-'
): string => {
  if (!value || value.trim() === '') return emptyText;

  // Очищаем текст от переносов и лишних пробелов
  const cleaned = cleanText(value);

  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength) + '...';
};

/**
 * Определяет, нужно ли показывать курсор "help" для элемента
 * @param text - текст элемента
 * @param maxLength - максимальная длина
 * @returns true, если нужно показывать курсор help
 */
export const shouldShowHelpCursor = (
  text: string | null | undefined,
  maxLength: number = 90
): boolean => {
  return shouldShowTooltip(text, maxLength);
};
