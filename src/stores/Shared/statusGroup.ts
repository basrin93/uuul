// stores/shared/statusGroup.ts
import { ref } from 'vue';

export enum StatusGroup {
  Active = 'Active',
  Archive = 'Archive',
  Approved_for_sale = 'Approved_for_sale',
  On_sale = 'On_sale',
  Sold = 'Sold'
}

export const currentStatusGroup = ref<StatusGroup>(StatusGroup.Active);