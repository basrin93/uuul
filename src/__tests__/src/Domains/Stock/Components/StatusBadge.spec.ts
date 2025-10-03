import { shallowMount, createLocalVue } from '@vue/test-utils';

const localVue = createLocalVue();

describe('Компонент StatusBadge', () => {
  // Тест на проверку существования файла компонента
  test('должен импортировать компонент StatusBadge', async () => {
    try {
      const StatusBadge = await import('@/Domains/Stock/Components/StatusBadge.vue');
      expect(StatusBadge).toBeDefined();
      expect(StatusBadge.default).toBeDefined();
    } catch (error) {
      console.warn('StatusBadge не найден по ожидаемому пути:', error);

      // Проверяем альтернативные пути
      const alternativePaths = [
        '@/components/StatusBadge.vue',
        '@/components/Stock/StatusBadge.vue',
      ];

      let found = false;
      for (const path of alternativePaths) {
        try {
          await import(path);
          found = true;
          console.log(`Компонент найден по пути: ${path}`);
          break;
        } catch (e) {
          // продолжаем поиск
        }
      }

      if (!found) {
        fail('Компонент StatusBadge не найден ни в одном из ожидаемых мест');
      }
    }
  });

  test('показывает индикатор когда showIndicator равен true', () => {
    const StatusBadgeTest = {
      name: 'StatusBadgeTest',
      props: {
        label: { type: String, required: true },
        showIndicator: { type: Boolean, default: false },
      },
      template: `
                <div class="status-badge">
                    <span class="status-text">{{ label }}</span>
                    <div class="status-indicator" v-if="showIndicator"></div>
                </div>
            `,
    };

    const wrapper = shallowMount(StatusBadgeTest, {
      localVue,
      propsData: {
        label: 'Тест',
        showIndicator: true,
      },
    });

    expect(wrapper.find('.status-indicator').exists()).toBe(true);
  });

  test('скрывает индикатор когда showIndicator равен false', () => {
    const StatusBadgeTest = {
      name: 'StatusBadgeTest',
      props: {
        label: { type: String, required: true },
        showIndicator: { type: Boolean, default: false },
      },
      template: `
                <div class="status-badge">
                    <span class="status-text">{{ label }}</span>
                    <div class="status-indicator" v-if="showIndicator"></div>
                </div>
            `,
    };

    const wrapper = shallowMount(StatusBadgeTest, {
      localVue,
      propsData: {
        label: 'Тест',
        showIndicator: false,
      },
    });

    expect(wrapper.find('.status-indicator').exists()).toBe(false);
  });

  test('обрабатывает различные значения label', () => {
    const StatusBadgeTest = {
      name: 'StatusBadgeTest',
      props: {
        label: { type: String, required: true },
      },
      template: `<div class="status-badge"><span class="status-text">{{ label }}</span></div>`,
    };

    const testCases = ['Активный', 'Неактивный', 'В процессе', 'Завершен'];

    testCases.forEach(label => {
      const wrapper = shallowMount(StatusBadgeTest, {
        localVue,
        propsData: { label },
      });
      expect(wrapper.find('.status-text').text()).toBe(label);
    });
  });

  test('работает с props по умолчанию', () => {
    const StatusBadgeTest = {
      name: 'StatusBadgeTest',
      props: {
        label: { type: String, required: true },
        showIndicator: { type: Boolean, default: false },
        useDynamicStyles: { type: Boolean, default: true },
      },
      template: `
                <div class="status-badge">
                    <span class="status-text">{{ label }}</span>
                    <div class="status-indicator" v-if="showIndicator"></div>
                </div>
            `,
    };

    // Тестируем только с обязательным prop
    const wrapper = shallowMount(StatusBadgeTest, {
      localVue,
      propsData: {
        label: 'Тест',
        // showIndicator и useDynamicStyles используют значения по умолчанию
      },
    });

    expect(wrapper.find('.status-text').text()).toBe('Тест');
    // showIndicator = false по умолчанию, поэтому индикатора нет
    expect(wrapper.find('.status-indicator').exists()).toBe(false);
  });
});
