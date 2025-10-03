/**
 * Описание заголовка таблицы
 */
export interface Header {
  text: string;
  value: string;
  sortable: boolean;
  visible: boolean;
  align?: string;
  required?: boolean;
}

/**
 * Описание элемента данных таблицы
 */
export interface Item {
  [key: string]: any;
}

export interface FooterProps {
  itemsPerPageOptions: number[];
  itemsPerPageText: string;
}

export interface SelectedItemStatus {
  uid: string;
  status: string | null;
  statusCode: string | null;
}

export interface SortOrder {
  index: number;
  direction: 'asc' | 'desc';
}
