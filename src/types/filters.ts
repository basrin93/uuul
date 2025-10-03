export interface Item {
  id?: string | number;
  [key: string]: any;
}

// Types for filters
export type ApprovedForSaleStatus = 'true' | 'false' | 'unknown';
export type TaxiStatus = 'true' | 'false';

export interface Filters {
  status: string[];
  vehicleType: string[];
  vehicleKind: string[];
  vehicleSubKind: string[];
  brand: string[];
  model: string[];
  equipment: string[];
  year: number[];
  liquidity: string[];
  powerHP: number[];
  powerKW: number[];
  yearMin: number | null;
  yearMax: number | null;
  powerHPMin: number | null;
  powerHPMax: number | null;
  powerKWMin: number | null;
  powerKWMax: number | null;
  dateOfSeizureMin: string | null;
  dateOfSeizureMax: string | null;
  realizationDateMin: string | null;
  realizationDateMax: string | null;
  seizureDurationMin: number | null;
  seizureDurationMax: number | null;
  terminationDurationMin: number | null;
  terminationDurationMax: number | null;
  valuationDurationMin: number | null;
  valuationDurationMax: number | null;
  valuationLastDurationMin: number | null;
  valuationLastDurationMax: number | null;
  exposurePeriodMin: number | null;
  exposurePeriodMax: number | null;
  // Дополнительные фильтры
  engineType: string[];
  wheelFormula: string[];
  transmissionType: string[];
  driveUnit: string[];
  responsible: string[];
  lessor: string[];
  lessee: string[];
  keysCount: string[];
  fuelType: string[];
  mileageMin: number | null;
  mileageMax: number | null;
  engineHoursMin: number | null;
  engineHoursMax: number | null;
  region: string[];
  address: string[];
  approved_for_sale: ApprovedForSaleStatus | null;
  includeTags: string[];
  excludeTags: string[];
  registrationStatus: string[];
  taxi: TaxiStatus | null;
}

export interface FilterRequest {
  query?: string | null;
  type?: string;
  subtype1?: string;
  subtype2?: string;
  brand?: string;
  model?: string;
  equipment?: string;
  liquidity?: string;
  status?: string;
  status_group?: string;
  year_min?: number | null;
  year_max?: number | null;
  engine_power_hp_min?: number | null;
  engine_power_hp_max?: number | null;
  engine_power_kw_min?: number | null;
  engine_power_kw_max?: number | null;
  date_of_seizure_min?: string | null;
  date_of_seizure_max?: string | null;
  realization_date_min?: string | null;
  realization_date_max?: string | null;
  seizure_duration_min?: number | null;
  seizure_duration_max?: number | null;
  termination_duration_min?: number | null;
  termination_duration_max?: number | null;
  valuation_duration_min?: number | null;
  valuation_duration_max?: number | null;
  valuation_last_duration_min?: number | null;
  valuation_last_duration_max?: number | null;
  exposure_period_min?: number | null;
  exposure_period_max?: number | null;
  mileage_min?: number | null;
  mileage_max?: number | null;
  engine_hours_min?: number | null;
  engine_hours_max?: number | null;
  statuses?: string[];
  types?: string[];
  subtypes1?: string[];
  subtypes2?: string[];
  brands?: string[];
  models?: string[];
  equipments?: string[];
  liquidities?: string[];
  // Дополнительные поля для запроса
  fuel_types?: string[];
  transmission_types?: string[];
  wheel_formulas?: string[];
  lessors?: string[];
  lessees?: string[];
  drive_units?: string[];
  keys_counts?: string[];
  responsible_users?: string[];
  regions?: string[];
  addresses?: string[];
  approved_for_sale?: ApprovedForSaleStatus | null;
  include_tags?: string[];
  exclude_tags?: string[];
  registration_status?: string[];
   taxi?: boolean | null;
}
