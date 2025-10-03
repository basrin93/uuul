import type { ComputedRef, Ref } from 'vue';

export interface EditableField {
  code: string;
  value: string;
  massChange: boolean;
  disabled?: boolean;
}

export interface StatusOption {
  code: string;
  name: string;
  isAvailableForAll: boolean;
}

export interface UserOption {
  uid: string;
  name: string;
  city: string | null;
  timezone: string | null;
  isBlocked: boolean;
  activityExternal: boolean;
}

export interface KeysCountOption {
  text: string;
  value: string;
}

export interface RestrictionOption {
  text: string;
  value: boolean;
}

// Импортируем интерфейс из сервиса
export { RegistrationStatusOption } from '@/services/Stock/api/Shared/RegistrationStatusService';

export interface FormState {
  status: StatusOption | null;
  responsible_user: UserOption | null;
  keys_count: string | null;
  owners_count: number | null;
  restrictions: boolean | null;
  registration_status: string | null;
  mileage: number | null;
  engine_hours: number | null;
  realization_cost: number | null;
  Avito: string | null;
  Drom: string | null;
  Alfaleasing: string | null;
}

export interface SelectedStatus {
  statusCode: string;
}

export interface MassEditStore {
  isLoading: Ref<boolean>;
  isStatusLoading: Ref<boolean>;
  isUsersLoading: Ref<boolean>;
  isKeysCountLoading: Ref<boolean>;
  isRegistrationStatusLoading: Ref<boolean>;
  fields: Ref<EditableField[]>;
  statusOptions: Ref<StatusOption[]>;
  userOptions: Ref<UserOption[]>;
  keysCountOptions: Ref<KeysCountOption[]>;
  restrictionOptions: Ref<RestrictionOption[]>;
  formState: Ref<FormState>;
  selectedFieldCodes: Ref<string[]>;
  selectedItemsCount: Ref<number>;
  showMultiSelectWarning: Ref<boolean>;
  isFieldAvailableForMassEdit: ComputedRef<(fieldCode: string) => boolean>;
  availableFields: ComputedRef<EditableField[]>;
  loadFields: () => Promise<void>;
  loadStatusOptions: (selectedStatuses?: SelectedStatus[]) => Promise<void>;
  loadUsers: () => Promise<void>;
  loadKeysCount: () => Promise<void>;
  loadRegistrationStatuses: () => Promise<void>;
  resetForm: () => void;
  prefillFormFromSingleItem: (item: any) => void;
  setSelectedItemsCount: (count: number) => void;
  handleFieldsChange: (selectedCodes: string[]) => void;
}