import { ref } from 'vue';
import { useStatusStyles } from '@/composables/useStatusStyles';

describe('useStatusStyles', () => {
  describe('statusClass - определение CSS класса по статусу', () => {
    test('возвращает status-not-seized для "расторгнут, не изъят"', () => {
      const { statusClass } = useStatusStyles('расторгнут, не изъят');
      expect(statusClass.value).toBe('status-not-seized');
    });

    test('возвращает status-seized для "расторгнут, изъят"', () => {
      const { statusClass } = useStatusStyles('расторгнут, изъят');
      expect(statusClass.value).toBe('status-seized');
    });

    test('возвращает status-impossible для "расторгнут, невозможно изъять"', () => {
      const { statusClass } = useStatusStyles('расторгнут, невозможно изъять');
      expect(statusClass.value).toBe('status-impossible');
    });

    test('возвращает status-sold для "расторгнут, реализован"', () => {
      const { statusClass } = useStatusStyles('расторгнут, реализован');
      expect(statusClass.value).toBe('status-sold');
    });

    test('возвращает status-evaluated для "оценен"', () => {
      const { statusClass } = useStatusStyles('оценен');
      expect(statusClass.value).toBe('status-evaluated');
    });

    test('возвращает status-preparing для "подготовка к продаже"', () => {
      const { statusClass } = useStatusStyles('подготовка к продаже');
      expect(statusClass.value).toBe('status-preparing');
    });

    test('возвращает status-on-sale для "в свободной продаже"', () => {
      const { statusClass } = useStatusStyles('в свободной продаже');
      expect(statusClass.value).toBe('status-on-sale');
    });

    test('возвращает status-reserved для "резерв"', () => {
      const { statusClass } = useStatusStyles('резерв');
      expect(statusClass.value).toBe('status-reserved');
    });

    test('возвращает status-default для неизвестного статуса', () => {
      const { statusClass } = useStatusStyles('неизвестный статус');
      expect(statusClass.value).toBe('status-default');
    });

    test('возвращает status-default для пустой строки', () => {
      const { statusClass } = useStatusStyles('');
      expect(statusClass.value).toBe('status-default');
    });

    test('возвращает status-default для null', () => {
      const { statusClass } = useStatusStyles(null as any);
      expect(statusClass.value).toBe('status-default');
    });

    test('работает без учета регистра', () => {
      const { statusClass } = useStatusStyles('ОЦЕНЕН');
      expect(statusClass.value).toBe('status-evaluated');
    });
  });

  describe('statusColors - определение цветов по классу', () => {
    test('возвращает правильные цвета для status-evaluated', () => {
      const { statusColors } = useStatusStyles('оценен');

      expect(statusColors.value).toEqual({
        bgColor: 'rgba(67, 208, 196, 0.15)',
        textColor: 'var(--status-evaluated-color, #1B8A80)',
        borderColor: 'var(--alfa_friendly_turquoise, #43D0C4)',
      });
    });

    test('возвращает правильные цвета для status-default', () => {
      const { statusColors } = useStatusStyles('неизвестный');

      expect(statusColors.value).toEqual({
        bgColor: 'rgba(173, 178, 189, 0.15)',
        textColor: 'var(--status-default-color, #232B34)',
        borderColor: 'var(--alfa_friendly_background_medium, #ADB2BD)',
      });
    });
  });

  describe('badgeStyle - инлайн стили', () => {
    test('возвращает полный объект стилей', () => {
      const { badgeStyle } = useStatusStyles('оценен');

      expect(badgeStyle.value).toMatchObject({
        backgroundColor: 'rgba(67, 208, 196, 0.15)',
        color: 'var(--status-evaluated-color, #1B8A80)',
        borderColor: 'var(--alfa_friendly_turquoise, #43D0C4)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderRadius: '16px',
        padding: '6px 12px',
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: '13px',
        fontWeight: 500,
      });
    });
  });

  describe('реактивность с ref', () => {
    test('обновляется при изменении ref значения', () => {
      const statusRef = ref('оценен');
      const { statusClass } = useStatusStyles(statusRef);

      expect(statusClass.value).toBe('status-evaluated');

      // Изменяем значение
      statusRef.value = 'резерв';
      expect(statusClass.value).toBe('status-reserved');
    });

    test('цвета должны обновляться при изменении статуса', () => {
      const statusRef = ref('оценен');
      const { statusColors } = useStatusStyles(statusRef);

      // Начальные цвета для "оценен"
      expect(statusColors.value.bgColor).toBe('rgba(67, 208, 196, 0.15)');

      // Меняем на "резерв"
      statusRef.value = 'резерв';
      expect(statusColors.value.bgColor).toBe('rgba(254, 233, 132, 0.25)');
    });
  });

  describe('currentStatus - возвращаемый ref', () => {
    test('должен возвращать переданное значение', () => {
      const { currentStatus } = useStatusStyles('тест');
      expect(currentStatus.value).toBe('тест');
    });

    test('должен возвращать тот же ref если передан ref', () => {
      const statusRef = ref('тест');
      const { currentStatus } = useStatusStyles(statusRef);
      expect(currentStatus).toBe(statusRef);
    });
  });
});
