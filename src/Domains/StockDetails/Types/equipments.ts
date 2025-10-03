export interface EquipmentType {
  uid: string;
  name: string;
  code?: string;
}

export interface EquipmentBrand {
  uid: string;
  name: string;
}

export interface EquipmentModel {
  uid: string;
  name: string;
}

export interface Equipment {
  uid: string;
  name: string;
  equipment_name?: string;
}

export interface LoadingFlags {
  isLoading: boolean;
  hasData: boolean;
}

// Типы для запросов
export interface TypeRequest {
  is_virtual?: boolean;
  parent?: string;
}

export interface BrandRequest {
  type: string;
  subtype1?: string;
  subtype2?: string;
}

export interface ModelRequest {
  brand: string;
  type: string;
  subtype1?: string;
  subtype2?: string;
}

export interface EquipmentRequest {
  model: string;
  brand: string;
  type: string;
  subtype1?: string;
  subtype2?: string;
}

export interface UpdateEquipmentRequest {
  equipment_uid: string;
}
