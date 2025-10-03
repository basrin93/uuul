import { computed } from 'vue';

/**
 * Composable для работы с URL изображений
 * Преобразует S3 URL в корректные URL для отображения
 */
export function useImageUrl() {
  const minioHost = window['SERVICE_ENVS']?.MINIO_HOST || 'https://s3.amazonaws.com/';

  /**
   * Обрабатывает URL изображения для корректного отображения
   * @param url - исходный URL изображения
   * @returns обработанный URL или null
   */
  const processImageUrl = (url: string | null | undefined): string | null => {
    if (!url || typeof url !== 'string' || !url.trim()) {
      return null;
    }

    // Если URL уже содержит протокол http/https, возвращаем как есть
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // Если URL начинается с s3://, заменяем на MinIO host
    if (url.startsWith('s3://')) {
      return url.replace('s3://', minioHost);
    }

    // Возвращаем URL без изменений
    return url;
  };

  /**
   * Создает computed свойство для обработки URL
   * @param urlRef - reactive ссылка на URL
   * @returns computed свойство с обработанным URL
   */
  const createProcessedUrl = (urlRef: () => string | null | undefined) => {
    return computed(() => processImageUrl(urlRef()));
  };

  /**
   * Проверяет, есть ли валидный URL изображения
   * @param url - URL для проверки
   * @returns true если URL валидный
   */
  const hasValidImageUrl = (url: string | null | undefined): boolean => {
    return !!(url && typeof url === 'string' && url.trim());
  };

  return {
    processImageUrl,
    createProcessedUrl,
    hasValidImageUrl,
    minioHost,
  };
}
