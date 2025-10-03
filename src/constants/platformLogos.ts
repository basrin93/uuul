export const PLATFORM_LOGOS = {
  Авито: '/assets/icons-logos/avito.svg',
  'auto.ru': '/assets/icons-logos/autoru.svg',
  Дром: '/assets/icons-logos/drom.svg',
  ТГ: '/assets/icons-logos/telegram.svg',
  'Альфа-лизинг': '/assets/icons-logos/alfa.svg',
} as const;

export const DEFAULT_PLATFORM_LOGO = '/assets/icons-logos/default.svg';

export type PlatformName = keyof typeof PLATFORM_LOGOS;
