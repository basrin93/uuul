import { cleanNumericValue } from '@/Domains/Stock/Utils/cleanNumericValue';

describe('cleanNumericValue', () => {
  test('должен извлекать число из строки с единицами измерения', () => {
    expect(cleanNumericValue('1200 км')).toBe(1200);
  });

  test('должен возвращать число без изменений при передаче числового значения', () => {
    expect(cleanNumericValue(1200)).toBe(1200);
    expect(cleanNumericValue(0)).toBe(0);
  });

  test('должен возвращать null при передаче объекта', () => {
    expect(cleanNumericValue({})).toBe(null);
    expect(cleanNumericValue({ value: 100 })).toBe(null);
  });

  test('должен возвращать null при передаче Infinity', () => {
    expect(cleanNumericValue(Infinity)).toBe(null);
    expect(cleanNumericValue(-Infinity)).toBe(null);
  });

  test('должен возвращать null при передаче неправильной строки', () => {
    expect(cleanNumericValue('текст без чисел')).toBe(null);
    expect(cleanNumericValue('abc')).toBe(null);
  });
});
