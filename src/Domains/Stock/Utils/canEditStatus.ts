import type { SelectedItemStatus } from '@/types';
/**
 * Базовая проверка одинаковости статусов
 */
export function canEditStatus(selectedStatuses: SelectedItemStatus[]): boolean {
  if (!selectedStatuses || selectedStatuses.length === 0) {
    return false;
  }
  return (
    (selectedStatuses.length === 1 &&
      selectedStatuses[0].status !== null &&
      selectedStatuses[0].statusCode !== null) ||
    selectedStatuses.every(
      o =>
        o.status !== null &&
        o.statusCode !== null &&
        o.status === selectedStatuses[0].status &&
        o.statusCode === selectedStatuses[0].statusCode
    )
  );
}
