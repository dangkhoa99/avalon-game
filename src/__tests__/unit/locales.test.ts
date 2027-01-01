import en from '@/i18n/locales/en.json';
import vi from '@/i18n/locales/vi.json';
import { describe, expect, test } from 'bun:test';

describe('locale files', () => {
  test('English and Vietnamese have the same keys', () => {
    expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort());
  });

  test.each([
    ['en', en],
    ['vi', vi],
  ])('%s has a text for every key', (_language, texts) => {
    const missing = Object.entries(texts).filter(([, text]) => {
      return typeof text !== 'string' || text.trim() === '';
    });

    expect(missing).toEqual([]);
  });
});
