import { computed, ref } from 'vue';
import { localStorageUtils } from '@/utils/localStorage';
import { currentStatusGroup } from '@/stores/Shared/statusGroup';
import type { ApprovedForSaleStatus, FilterRequest, Filters } from '@/types/filters';

const getFiltersStorageKey = (group: string) => `vehicle-filters-${group.toLowerCase()}`;

export function useFilters() {
  const filters = ref<Filters>({
    status: [],
    vehicleType: [],
    vehicleKind: [],
    vehicleSubKind: [],
    brand: [],
    model: [],
    equipment: [],
    year: [],
    liquidity: [],
    powerHP: [],
    powerKW: [],
    yearMin: null,
    yearMax: null,
    powerHPMin: null,
    powerHPMax: null,
    powerKWMin: null,
    powerKWMax: null,
    dateOfSeizureMin: null,
    dateOfSeizureMax: null,
    realizationDateMin: null,
    realizationDateMax: null,
    seizureDurationMin: null,
    seizureDurationMax: null,
    terminationDurationMin: null,
    terminationDurationMax: null,
    valuationDurationMin: null,
    valuationDurationMax: null,
    valuationLastDurationMin: null,
    valuationLastDurationMax: null,
    exposurePeriodMin: null,
    exposurePeriodMax: null,
    engineType: [],
    wheelFormula: [],
    transmissionType: [],
    driveUnit: [],
    responsible: [],
    lessor: [],
    lessee: [],
    keysCount: [],
    fuelType: [],
    mileageMin: null,
    mileageMax: null,
    engineHoursMin: null,
    engineHoursMax: null,
    region: [],
    approved_for_sale: null,
    taxi: null,
    address: [],
    includeTags: [],
    excludeTags: [],
    registrationStatus: [],
  });

  const appliedFilters = ref<Filters>(getEmptyFilters());

  function getEmptyFilters(): Filters {
    return {
      status: [],
      vehicleType: [],
      vehicleKind: [],
      vehicleSubKind: [],
      brand: [],
      model: [],
      equipment: [],
      year: [],
      liquidity: [],
      powerHP: [],
      powerKW: [],
      yearMin: null,
      yearMax: null,
      powerHPMin: null,
      powerHPMax: null,
      powerKWMin: null,
      powerKWMax: null,
      dateOfSeizureMin: null,
      dateOfSeizureMax: null,
      realizationDateMin: null,
      realizationDateMax: null,
      seizureDurationMin: null,
      seizureDurationMax: null,
      terminationDurationMin: null,
      terminationDurationMax: null,
      valuationDurationMin: null,
      valuationDurationMax: null,
      valuationLastDurationMin: null,
      valuationLastDurationMax: null,
      exposurePeriodMin: null,
      exposurePeriodMax: null,
      engineType: [],
      wheelFormula: [],
      transmissionType: [],
      driveUnit: [],
      responsible: [],
      lessor: [],
      lessee: [],
      keysCount: [],
      fuelType: [],
      mileageMin: null,
      mileageMax: null,
      engineHoursMin: null,
      engineHoursMax: null,
      region: [],
      approved_for_sale: null,
      taxi: null,
      address: [],
      includeTags: [],
      excludeTags: [],
      registrationStatus: [],
    };
  }

  function loadFiltersFromStorage(group: string): void {
    const savedFilters = localStorageUtils.getData(getFiltersStorageKey(group));
    if (savedFilters) {
      filters.value = savedFilters;
      appliedFilters.value = JSON.parse(JSON.stringify(savedFilters));
    } else {
      filters.value = getEmptyFilters();
      appliedFilters.value = getEmptyFilters();
    }
  }

  function saveFiltersToStorage(group: string): void {
    localStorageUtils.saveData(getFiltersStorageKey(group), filters.value);
  }

  function clearFiltersFromStorage(group: string): void {
    localStorageUtils.clearData(getFiltersStorageKey(group));
    filters.value = getEmptyFilters();
    appliedFilters.value = getEmptyFilters();
  }

  function saveAppliedFilters(): void {
    appliedFilters.value = JSON.parse(JSON.stringify(filters.value));
  }

  function isFilterApplied(filterType: keyof Filters): boolean {
    const appliedValue = appliedFilters.value[filterType];

    if (Array.isArray(appliedValue)) {
      return appliedValue.length > 0;
    } else {
      return appliedValue !== null && appliedValue !== undefined && appliedValue !== '';
    }
  }

  function clearAppliedFilters(): void {
    appliedFilters.value = getEmptyFilters();
  }

  function hasActiveFiltersInGroup(group: 'Active' | 'Archive'): boolean {
    const savedFilters = localStorageUtils.getData(getFiltersStorageKey(group));
    if (!savedFilters) return false;

    return Object.values(savedFilters).some(filterValues => {
      if (Array.isArray(filterValues)) {
        return filterValues.length > 0;
      } else {
        return filterValues !== null && filterValues !== undefined;
      }
    });
  }

  const activeFiltersCount = computed(() => {
    let count = 0;

    for (const key in filters.value) {
      const value = filters.value[key as keyof Filters];

      if (Array.isArray(value)) {
        count += value.length;
      } else if (value !== null && value !== undefined && value !== '') {
        count += 1;
      }
    }

    return count || 0;
  });

  function createServerFilters(storeFilters: Filters, searchValue?: string): FilterRequest {
    const extractValues = (items: any[]) => {
      if (!items || !items.length) return [];

      if (typeof items[0] === 'object' && items[0] !== null && 'value' in items[0]) {
        return items.map(item => item.value);
      }

      return items;
    };

    const processKeysCount = (keys: string[]) => {
      if (!keys || !keys.length) return [];

      const keyMapping: Record<string, string> = {
        'Не применимо': 'NONE',
        '1 ключ': 'ONE',
        '2 ключа': 'TWO',
      };

      return keys.map(key => keyMapping[key] || key);
    };

    const getApprovedForSaleValue = (): ApprovedForSaleStatus | undefined => {
      const value = storeFilters.approved_for_sale;
      return value !== null ? value : undefined;
    };

    const getTaxiValue = (): boolean | undefined => {
      const value = storeFilters.taxi;
      if (value === 'true') return true;
      if (value === 'false') return false;
      return undefined;
    };

    const serverFilters: FilterRequest = {
      query: searchValue || null,
      statuses: extractValues(storeFilters.status || []),
      types: extractValues(storeFilters.vehicleType || []),
      subtypes1: extractValues(storeFilters.vehicleKind || []),
      subtypes2: extractValues(storeFilters.vehicleSubKind || []),
      brands: extractValues(storeFilters.brand || []),
      models: extractValues(storeFilters.model || []),
      equipments: extractValues(storeFilters.equipment || []),
      liquidities: extractValues(storeFilters.liquidity || []),

      year_min: storeFilters.yearMin != null ? storeFilters.yearMin : null,
      year_max: storeFilters.yearMax != null ? storeFilters.yearMax : null,
      engine_power_hp_min: storeFilters.powerHPMin != null ? storeFilters.powerHPMin : null,
      engine_power_hp_max: storeFilters.powerHPMax != null ? storeFilters.powerHPMax : null,
      engine_power_kw_min: storeFilters.powerKWMin != null ? storeFilters.powerKWMin : null,
      engine_power_kw_max: storeFilters.powerKWMax != null ? storeFilters.powerKWMax : null,
      date_of_seizure_min:
          storeFilters.dateOfSeizureMin != null ? storeFilters.dateOfSeizureMin : null,
      date_of_seizure_max:
          storeFilters.dateOfSeizureMax != null ? storeFilters.dateOfSeizureMax : null,
      realization_date_min:
          storeFilters.realizationDateMin != null ? storeFilters.realizationDateMin : null,
      realization_date_max:
          storeFilters.realizationDateMax != null ? storeFilters.realizationDateMax : null,
      seizure_duration_min:
          storeFilters.seizureDurationMin != null ? storeFilters.seizureDurationMin : null,
      seizure_duration_max:
          storeFilters.seizureDurationMax != null ? storeFilters.seizureDurationMax : null,
      termination_duration_min:
          storeFilters.terminationDurationMin != null ? storeFilters.terminationDurationMin : null,
      termination_duration_max:
          storeFilters.terminationDurationMax != null ? storeFilters.terminationDurationMax : null,
      valuation_duration_min:
          storeFilters.valuationDurationMin != null ? storeFilters.valuationDurationMin : null,
      valuation_duration_max:
          storeFilters.valuationDurationMax != null ? storeFilters.valuationDurationMax : null,
      valuation_last_duration_min:
          storeFilters.valuationLastDurationMin != null
              ? storeFilters.valuationLastDurationMin
              : null,
      valuation_last_duration_max:
          storeFilters.valuationLastDurationMax != null
              ? storeFilters.valuationLastDurationMax
              : null,
      exposure_period_min:
          storeFilters.exposurePeriodMin != null ? storeFilters.exposurePeriodMin : null,
      exposure_period_max:
          storeFilters.exposurePeriodMax != null ? storeFilters.exposurePeriodMax : null,
      mileage_min: storeFilters.mileageMin != null ? storeFilters.mileageMin : null,
      mileage_max: storeFilters.mileageMax != null ? storeFilters.mileageMax : null,
      engine_hours_min: storeFilters.engineHoursMin != null ? storeFilters.engineHoursMin : null,
      engine_hours_max: storeFilters.engineHoursMax != null ? storeFilters.engineHoursMax : null,

      fuel_types: extractValues(storeFilters.fuelType || []),
      transmission_types: extractValues(storeFilters.transmissionType || []),
      wheel_formulas: extractValues(storeFilters.wheelFormula || []),
      lessors: extractValues(storeFilters.lessor || []),
      lessees: extractValues(storeFilters.lessee || []),
      drive_units: extractValues(storeFilters.driveUnit || []),
      keys_counts: processKeysCount(storeFilters.keysCount || []),
      responsible_users: extractValues(storeFilters.responsible || []),
      regions: extractValues(storeFilters.region || []),
      addresses: extractValues(storeFilters.address || []),

      include_tags: extractValues(storeFilters.includeTags || []),
      exclude_tags: extractValues(storeFilters.excludeTags || []),

      status_group: currentStatusGroup.value,
    };

    const approvedValue = getApprovedForSaleValue();
    if (approvedValue !== undefined) {
      serverFilters.approved_for_sale = approvedValue;
    }

    if (storeFilters.registrationStatus && storeFilters.registrationStatus.length > 0) {
      serverFilters.registration_status = extractValues(storeFilters.registrationStatus);
    }

    const taxiValue = getTaxiValue();
    if (taxiValue !== undefined) {
      serverFilters.taxi = taxiValue; 
    }

    return serverFilters;
  }

  const statusFilter = computed({
    get: () => filters.value.status,
    set: value => (filters.value.status = value),
  });

  return {
    filters,
    appliedFilters,
    statusFilter,
    activeFiltersCount,
    getEmptyFilters,
    loadFiltersFromStorage,
    saveFiltersToStorage,
    clearFiltersFromStorage,
    hasActiveFiltersInGroup,
    createServerFilters,
    saveAppliedFilters,
    isFilterApplied,
    clearAppliedFilters,
  };
}