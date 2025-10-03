import { defineStore } from 'pinia';
import { ref } from 'vue';
import ParticipantsService from '@/Domains/StockDetails/API/Participants/ParticipantsService';

interface Participant {
  uid: string;
  name: string;
  inn?: string;
}

export const useParticipantsStore = defineStore('participants', () => {
  const participants = ref<Participant[]>([]);
  const isLoading = ref(false);
  const isAdding = ref(false);

  const loadParticipants = async (type: string) => {
    try {
      isLoading.value = true;
      const result = await ParticipantsService.fetchParticipants(type);

      const cleanedResult = result
        .filter(item => item && typeof item === 'object')
        .map(item => ({
          uid: item.uid || '',
          name: item.name || 'Без названия',
          inn: item.inn || undefined,
        }))
        .filter(item => item.uid && item.name);

      participants.value = cleanedResult;
    } catch (error) {
      console.error('Ошибка загрузки участников:', error);
      participants.value = [];
      throw error;
    } finally {
      isLoading.value = false;
    }
  };

  const addParticipant = async (
    leasingAgreementUid: string,
    participantUid: string,
    type: string
  ) => {
    try {
      isAdding.value = true;
      await ParticipantsService.addParticipant(leasingAgreementUid, participantUid, type);
    } catch (error) {
      console.error('Ошибка добавления участника:', error);
      throw error;
    } finally {
      isAdding.value = false;
    }
  };

  const clearParticipants = () => {
    participants.value = [];
  };

  return {
    participants,
    isLoading,
    isAdding,
    loadParticipants,
    addParticipant,
    clearParticipants,
  };
});
