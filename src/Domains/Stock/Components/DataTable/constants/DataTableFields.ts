export interface ClassifiedAdsPlatform {
  key: string;
  value: string;
}

// Поля, которые обрабатываются специальными компонентами
export const PROCESSED_FIELDS = [
  'index',
  'status.name',
  'vin',
  'lot_number',
  'state_number',
  'leasing_contract.leasing_contract_number',
  'comment',
  'parking.address',
  'tags',
  'responsible.employee_display',
];

// Платформы объявлений
export const CLASSIFIED_ADS_PLATFORMS: ClassifiedAdsPlatform[] = [
  { key: 'alfa', value: 'classified_ads.alfa' },
  { key: 'avito', value: 'classified_ads.avito' },
  { key: 'autoru', value: 'classified_ads.autoru' },
  { key: 'tg', value: 'classified_ads.tg' },
  { key: 'drom', value: 'classified_ads.drom' },
];
