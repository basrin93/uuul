export const SALE_TYPES = {
  MONEY_REALIZATION: 'moneyrealization',
  LEASING_TRANSFER: 'leasingtransfer',
} as const;

export const SALE_TYPE_DISPLAY_NAMES = {
  [SALE_TYPES.MONEY_REALIZATION]: 'Реализован в деньги',
  [SALE_TYPES.LEASING_TRANSFER]: 'Передан в лизинг',
} as const;

export const CLIENT_TYPE_MAP = {
  individual: 'individual',
  sole_proprietor: 'soleproprietor',
  legal_entity: 'legalentity',
  non_resident: 'nonresident',
} as const;
