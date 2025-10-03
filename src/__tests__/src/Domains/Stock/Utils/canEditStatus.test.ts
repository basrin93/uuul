import { canEditStatus } from '@/Domains/Stock/Utils/canEditStatus';
import { SelectedItemStatus } from '@/types/table';

describe('canEditStatus', () => {
  describe('возвращает true', () => {
    test('когда массив содержит только один элемент', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'активный',
          statusCode: 'active',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(true);
    });

    test('когда все элементы имеют одинаковый статус', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'активный',
          statusCode: 'active',
        },
        {
          uid: '2',
          status: 'активный',
          statusCode: 'active',
        },
        {
          uid: '3',
          status: 'активный',
          statusCode: 'active',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(true);
    });
  });

  describe('возвращает false', () => {
    test('когда несколько элементов с одинаковым статусом "неактивный"', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'неактивный',
          statusCode: 'inactive',
        },
        {
          uid: '2',
          status: 'неактивный',
          statusCode: 'different_code',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда один элемент со статусом null', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: null,
          statusCode: null,
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда все элементы имеют статус null', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: null,
          statusCode: null,
        },
        {
          uid: '2',
          status: null,
          statusCode: null,
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда массив пустой', () => {
      const selectedStatuses: SelectedItemStatus[] = [];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда элементы имеют разные статусы', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'активный',
          statusCode: 'active',
        },
        {
          uid: '2',
          status: 'неактивный',
          statusCode: 'inactive',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда один элемент имеет статус null, а другой - не null', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: null,
          statusCode: null,
        },
        {
          uid: '2',
          status: 'активный',
          statusCode: 'active',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда несколько элементов с разными статусами', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'активный',
          statusCode: 'active',
        },
        {
          uid: '2',
          status: 'неактивный',
          statusCode: 'inactive',
        },
        {
          uid: '3',
          status: 'заблокированный',
          statusCode: 'blocked',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });

    test('когда смешаны null и строковые статусы', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'активный',
          statusCode: 'active',
        },
        {
          uid: '2',
          status: null,
          statusCode: null,
        },
        {
          uid: '3',
          status: 'активный',
          statusCode: 'active',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(false);
    });
  });

  describe('граничные случаи', () => {
    test('работает корректно с большим количеством элементов с одинаковым статусом', () => {
      const selectedStatuses: SelectedItemStatus[] = Array.from({ length: 100 }, (_, index) => ({
        uid: `${index + 1}`,
        status: 'активный',
        statusCode: 'active',
      }));

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(true);
    });

    test('работает корректно со статусами содержащими специальные символы', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: 'тест-статус_123!@#',
          statusCode: 'test_status',
        },
        {
          uid: '2',
          status: 'тест-статус_123!@#',
          statusCode: 'test_status',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(true);
    });

    test('работает корректно с пустыми строками в качестве статуса', () => {
      const selectedStatuses: SelectedItemStatus[] = [
        {
          uid: '1',
          status: '',
          statusCode: '',
        },
        {
          uid: '2',
          status: '',
          statusCode: '',
        },
      ];

      const result = canEditStatus(selectedStatuses);

      expect(result).toBe(true);
    });
  });
});
