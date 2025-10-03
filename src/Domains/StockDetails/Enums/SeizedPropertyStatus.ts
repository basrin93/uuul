export enum SeizedPropertyStatus {
  TerminatedNotSeized = 'TerminatedNotSeized',
  TerminatedSeized = 'TerminatedSeized',
  TerminatedImpossibleSeized = 'TerminatedImpossibleSeized',
  TerminatedSelling = 'TerminatedSelling',
  Returned = 'Returned',
  Leased = 'Leased',
  Sold = 'Sold',
  TransferredToCorpPark = 'TransferredToCorpPark',
  Valuated = 'Valuated',
  PreparationForSale = 'PreparationForSale',
  FreeSale = 'FreeSale',
  Reserved = 'Reserved',
}

interface SeizedPropertyStatusDictionaryItem {
  code: SeizedPropertyStatus;
  name: string;
  isAvailableForAll: boolean;
}

type SeizedPropertyStatusesType = {
  [key: string]: SeizedPropertyStatusDictionaryItem;
};

export const SeizedPropertyStatuses: SeizedPropertyStatusesType = {
  TerminatedNotSeized: {
    code: SeizedPropertyStatus.TerminatedNotSeized,
    name: 'Расторгнут, не изъят',
    isAvailableForAll: true,
  },
  TerminatedSeized: {
    code: SeizedPropertyStatus.TerminatedSeized,
    name: 'Расторгнут, изъят',
    isAvailableForAll: true,
  },
  TerminatedImpossibleSeized: {
    code: SeizedPropertyStatus.TerminatedImpossibleSeized,
    name: 'Расторгнут, невозможно изъять',
    isAvailableForAll: true,
  },
  TerminatedSelling: {
    code: SeizedPropertyStatus.TerminatedSelling,
    name: 'Расторгнут, реализован',
    isAvailableForAll: true,
  },
  Returned: {
    code: SeizedPropertyStatus.Returned,
    name: 'Возвращен/Выкуплен ЛП',
    isAvailableForAll: true,
  },
  Leased: {
    code: SeizedPropertyStatus.Leased,
    name: 'Передан в лизинг',
    isAvailableForAll: true,
  },
  Sold: {
    code: SeizedPropertyStatus.Sold,
    name: 'Реализован в деньги',
    isAvailableForAll: true,
  },
  TransferredToCorpPark: {
    code: SeizedPropertyStatus.TransferredToCorpPark,
    name: 'Передан в кор. парк',
    isAvailableForAll: true,
  },
  Valuated: {
    code: SeizedPropertyStatus.Valuated,
    name: 'Оценен',
    isAvailableForAll: true,
  },
  PreparationForSale: {
    code: SeizedPropertyStatus.PreparationForSale,
    name: 'Подготовка к продаже',
    isAvailableForAll: true,
  },
  FreeSale: {
    code: SeizedPropertyStatus.FreeSale,
    name: 'В свободной продаже',
    isAvailableForAll: true,
  },
  Reserved: {
    code: SeizedPropertyStatus.Reserved,
    name: 'Резерв',
    isAvailableForAll: true,
  },
};

/**
 * Сопоставление названий статусов с их кодами
 */
export const statusNameToCode = Object.fromEntries(
  Object.values(SeizedPropertyStatuses).map(({ name, code }) => [name, code])
);
