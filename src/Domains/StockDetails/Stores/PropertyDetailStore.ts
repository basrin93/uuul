import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import SeizedPropertyDetailService from '@/Domains/StockDetails/API/Main/SeizedPropertyDetailService';
import type { PropertyDetail } from '@/types';

export const usePropertyDetailStore = defineStore('propertyDetail', () => {
  const currentPropertyDetail = ref<PropertyDetail | null>(null);
  const currentUid = ref<string | null>(null);
  const isLoading = ref<Record<string, boolean>>({});
  const errors = ref<Record<string, Error | null>>({});

  async function fetchPropertyDetail(uid: string): Promise<PropertyDetail | null> {
    if (!uid) return null;

    try {
      isLoading.value[uid] = true;
      errors.value[uid] = null;
      currentUid.value = uid;

      const data = await SeizedPropertyDetailService.fetchPropertyDetail(uid);
      currentPropertyDetail.value = data;
      return data;
    } catch (error) {
      errors.value[uid] = error instanceof Error ? error : new Error('Неизвестная ошибка');
      currentPropertyDetail.value = null;
      return null;
    } finally {
      isLoading.value[uid] = false;
    }
  }

  const getPropertyDetail = computed(() => (uid: string) => {
    if (!uid) return null;

    if (currentUid.value !== uid) {
      fetchPropertyDetail(uid);
    }

    return currentPropertyDetail.value;
  });

  const leasingContractUid = computed(() => {
    const detail = currentPropertyDetail.value;
    return detail?.leasing_contract_uid || null;
  });

  const equipmentData = computed(() => {
    const detail = currentPropertyDetail.value;
    if (!detail?.partials?.length) return null;

    const equipmentPartial = detail.partials.find(partial => partial.type === 'Equipment');

    if (!equipmentPartial?.value) return null;

    try {
      return JSON.parse(equipmentPartial.value);
    } catch (error) {
      console.error('Ошибка парсинга данных оборудования:', error);
      return null;
    }
  });

  const partials = computed(() => {
    return currentPropertyDetail.value?.partials || [];
  });

  const getLoadingStatus = computed(() => (uid: string) => isLoading.value[uid] || false);

  const getError = computed(() => (uid: string) => errors.value[uid] || null);

  return {
    currentPropertyDetail,
    currentUid,
    fetchPropertyDetail,
    getPropertyDetail,
    getLoadingStatus,
    getError,
    leasingContractUid,
    equipmentData,
    partials,
  };
});
