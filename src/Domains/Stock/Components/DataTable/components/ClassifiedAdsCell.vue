<template>
  <div class="classified-ads-cell" @click="handleCellClick">
    <!-- Если есть ссылка - показываем логотип -->
    <div v-if="hasLink" class="platform-logo-container" @click="openLink">
      <img
          :src="getPlatformLogo(platform)"
          :alt="platform"
          class="platform-logo"
          @error="onImageError"
      />
      <v-icon class="external-link-icon" size="14">mdi-open-in-new</v-icon>
    </div>

    <!-- Если нет ссылки - показываем прочерк -->
    <div v-else class="no-link" @click="handleNoLinkClick">-</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DEFAULT_PLATFORM_LOGO, PLATFORM_LOGOS } from '@/constants/platformLogos';

interface Props {
  classifiedAd: {
    link?: string | null;
    status?: {
      code?: string;
      value?: string;
    };
  } | null;
  platform: string;
}

const props = defineProps({
  classifiedAd: {
    type: [Object, null],
    required: false,
    default: null,
  },
  platform: {
    type: String,
    required: true,
  },
});

const hasLink = computed(() => {
  return props.classifiedAd?.link &&
      typeof props.classifiedAd.link === 'string' &&
      props.classifiedAd.link.trim() !== '';
});

const getPlatformLogo = (platform: string): string => {
  const codeToName: Record<string, keyof typeof PLATFORM_LOGOS> = {
    alfa: 'Альфа-лизинг',
    alfaleasing: 'Альфа-лизинг',
    avito: 'Авито',
    autoru: 'auto.ru',
    'auto.ru': 'auto.ru',
    tg: 'ТГ',
    telegram: 'ТГ',
    drom: 'Дром',
  };

  const platformName = codeToName[platform.toLowerCase()];
  return platformName ? PLATFORM_LOGOS[platformName] : DEFAULT_PLATFORM_LOGO;
};

const handleCellClick = (event: Event) => {
  event.stopPropagation();
  event.preventDefault();
};

const openLink = (event: Event) => {
  event.stopPropagation();
  event.preventDefault();

  if (hasLink.value && props.classifiedAd?.link) {
    window.open(props.classifiedAd.link, '_blank', 'noopener,noreferrer');
  }
};

const handleNoLinkClick = (event: Event) => {
  event.stopPropagation();
  event.preventDefault();
};

const onImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = DEFAULT_PLATFORM_LOGO;
};
</script>

<style lang="sass" scoped>
.classified-ads-cell
  display: flex
  align-items: center
  height: 100%
  min-height: 40px
  width: 100%
  cursor: default !important
  justify-content: flex-start !important
  text-align: left !important
  padding: 0 16px

.platform-logo-container
  display: flex
  align-items: center
  justify-content: center
  gap: 6px
  cursor: pointer
  padding: 4px 8px
  border-radius: 4px
  transition: background-color 0.2s ease
  width: 100%

  &:hover
    background-color: rgba(0, 0, 0, 0.04)

    .external-link-icon
      opacity: 1

.platform-logo
  width: 24px
  height: 24px
  object-fit: contain
  border-radius: 4px

.external-link-icon
  color: #666666
  opacity: 0.6
  transition: opacity 0.2s ease

.no-link
  color: rgba(0, 0, 0, 0.6)
  font-weight: 400
  cursor: default
  user-select: none
</style>