<template>
  <div>
    <div class="participants-row" v-if="data.initiator || data.manager || data.groupLeader">
      <div class="participant-item" v-if="data.initiator">
        <span class="info-label">Инициатор: </span>
        <span class="info-value">{{ data.initiator }}.</span>
      </div>
      
      <div class="participant-item" v-if="data.manager">
        <span class="info-label">Менеджер: </span>
        <span class="info-value">{{ data.manager }}.</span>
      </div>
      
      <div class="participant-item" v-if="data.groupLeader">
        <span class="info-label">Руководитель: </span>
        <span class="info-value">{{ data.groupLeader }}.</span>
      </div>
    </div>

    <div class="realization-info-cards">
      <!-- Финансовая информация -->
      <v-card class="info-card financial-card" flat>
        <v-card-title class="card-header">
          <span class="header-title">Финансовая информация</span>
        </v-card-title>
        
        <v-card-text class="card-content">
          <div class="info-row">
            <span class="info-label">Дата реализации:</span>
            <span class="info-value">{{ formatDate(data.realizationDate) }}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Цена реализации:</span>
            <span class="info-value price-value">{{ formatCurrency(data.realizationPrice) }}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Дельта:</span>
            <span class="info-value" :class="getDeltaClass(data.deltaString)">
              {{ data.deltaString || 'Не указана' }}
            </span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Договор:</span>
            <span class="info-value">{{ data.contractType || 'Не указан' }}</span>
          </div>

          <div class="info-row" v-if="data.projectNumber">
            <span class="info-label">Номер проекта:</span>
            <span class="info-value">{{ data.projectNumber }}</span>
          </div>
        </v-card-text>
      </v-card>

      <!-- Информация о покупателе -->
      <v-card class="info-card buyer-card" flat>
        <v-card-title class="card-header">
          <span class="header-title">Информация о покупателе</span>
        </v-card-title>
        
        <v-card-text class="card-content">
          <div class="info-row">
            <span class="info-label">Покупатель:</span>
            <span class="info-value buyer-name">{{ data.buyerName || 'Не указан' }}</span>
          </div>
          
          <div class="info-row" v-if="data.buyerInn">
            <span class="info-label">ИНН покупателя:</span>
            <span class="info-value">{{ data.buyerInn }}</span>
          </div>
          
          <div class="info-row" v-if="data.buyerPhone">
            <span class="info-label">Номер телефона:</span>
            <span class="info-value contact-phone">{{ data.buyerPhone }}</span>
          </div>
          
          <div class="info-row" v-if="data.buyerEmail">
            <span class="info-label">Email:</span>
            <span class="info-value contact-email">{{ data.buyerEmail }}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Источник:</span>
            <span class="info-value">{{ data.source || 'Не указан' }}</span>
          </div>
          
          <div class="info-row" v-if="data.sourceComment">
            <span class="info-label">Пояснение к источнику:</span>
            <span class="info-value source-comment">{{ data.sourceComment }}</span>
          </div>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface RealizationData {
  realizationDate?: string;
  realizationPrice?: number;
  deltaString?: string;
  contractType?: string;
  buyerName?: string;
  buyerInn?: string;
  buyerPhone?: string;
  buyerEmail?: string;
  source?: string;
  sourceComment?: string;
  initiator?: string;
  manager?: string;
  groupLeader?: string;
  projectNumber?: string;
}

interface Props {
  data: RealizationData;
}

const props = defineProps<Props>();

// Форматирование даты
const formatDate = (date?: string): string => {
  if (!date) return 'Не указана';
  
  try {
    const dateObj = new Date(date);
    return dateObj.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    });
  } catch {
    return date;
  }
};

// Определение класса для дельты (положительная/отрицательная)
const getDeltaClass = (deltaString?: string): string => {
  if (!deltaString) return 'delta-value';
  
  if (deltaString.trim().startsWith('-')) {
    return 'delta-negative';
  } else if (deltaString.match(/^\d/) || deltaString.match(/^\+/)) {
    return 'delta-positive';
  }
  
  return 'delta-value';
};

const formatCurrency = (amount?: number): string => {
  if (amount === undefined) return 'Не указана';
  
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};
</script>

<style lang="sass" scoped>
.realization-info-cards
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 90vw), 1fr))
  grid-template-rows: 1fr
  gap: clamp(16px, 2vw, 24px)
  margin-bottom: clamp(20px, 3vh, 32px)
  align-items: stretch
  max-height: 80vh
  overflow-y: auto

.info-card
  border-radius: clamp(6px, 1vw, 12px)
  background: $alfa_friendly_white
  border: 1px solid $alfa_friendly_background_light
  box-shadow: none
  display: flex
  flex-direction: column
  min-height: clamp(200px, 25vh, 400px)
  max-height: 70vh

.card-header
  background: $alfa_friendly_background_ultra_light
  padding: clamp(12px, 2vh, 12px) 
  border-bottom: 1px solid $alfa_friendly_background_light
  display: flex
  align-items: center
  min-height: clamp(48px, 8vh, 64px)

.card-content
  padding: clamp(12px, 2.5vh, 12px)
  flex: 1
  overflow-y: auto

.info-row
  display: flex
  justify-content: space-between
  align-items: flex-start
  margin-bottom: clamp(12px, 2vh, 20px)
  gap: clamp(12px, 2vw, 20px)

  &:last-child
    margin-bottom: 0

.participants-row
  display: flex
  flex-wrap: wrap
  gap: clamp(16px, 2.5vw, 16px)
  align-items: center
  justify-content: flex-start
  margin-bottom: clamp(8px, 3vh, 12px)

.info-label
  font-size: clamp(12px, 1.6vw, 15px)
  color: rgba(0, 0, 0, 0.87)
  font-weight: 600
  flex-shrink: 0
  min-width: clamp(120px, 20vw, 160px)
  line-height: 1.4

.info-value
  font-size: clamp(12px, 1.6vw, 15px)
  color: rgba(0, 0, 0, 0.87)
  font-weight: 400
  text-align: right
  word-break: break-word
  max-height: clamp(60px, 10vh, 100px)
  line-height: 1.4

  &.price-value
    color: rgba(0, 0, 0, 0.87)
    font-weight: 500
    font-size: clamp(13px, 1.7vw, 16px)

  &.buyer-name
    color: rgba(0, 0, 0, 0.87)
    font-weight: 500

  &.contact-phone
    color: rgba(0, 0, 0, 0.87)
    font-weight: 400

  &.contact-email
    color: rgba(0, 0, 0, 0.87)
    font-weight: 400
    text-align: left
    word-break: break-all

  &.delta-positive
    color: $alfa_friendly_succes
    font-weight: 500
    font-size: clamp(13px, 1.7vw, 16px)

  &.delta-negative
    color: $alfa_friendly_red
    font-weight: 500
    font-size: clamp(13px, 1.7vw, 16px)

  &.delta-value
    color: rgba(0, 0, 0, 0.87)
    font-weight: 500
    font-size: clamp(13px, 1.7vw, 16px)

  &.source-comment
    text-align: left

@media (min-width: 1400px)
  .realization-info-cards
    grid-template-columns: repeat(auto-fit, minmax(min(350px, 30vw), 1fr))
    gap: clamp(20px, 1.5vw, 28px)
    max-height: 75vh

  .info-card
    min-height: clamp(220px, 22vh, 350px)
    max-height: 65vh

  .header-title
    font-size: clamp(13px, 1.2vw, 17px)

  .info-label, .info-value
    font-size: clamp(13px, 1.1vw, 16px)
</style>