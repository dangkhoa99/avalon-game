import { App } from '@/App';
import { LocalStorageKeys, ThemeSettings } from '@/constants';
import { i18n } from '@/i18n';
import { useSettingsStore } from '@/stores';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test } from 'bun:test';

beforeEach(async () => {
  await i18n.changeLanguage('en');
  useSettingsStore.setState({ theme: ThemeSettings.DEFAULT });
});

describe('home screen', () => {
  test('the theme button switches the page to light and remembers it', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.classList.contains(ThemeSettings.DARK_CLASS)).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));

    expect(document.documentElement.classList.contains(ThemeSettings.DARK_CLASS)).toBe(false);
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeDefined();
    expect(localStorage.getItem(LocalStorageKeys.SETTINGS)).toContain('"theme":"light"');
  });

  test('choosing Vietnamese translates the page and remembers it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('combobox', { name: 'Language' }));
    const option = await screen.findByRole('option', { name: 'Tiếng Việt' });
    await user.click(option);

    const tagline = await screen.findByText('Game suy luận ẩn vai cho 5-10 người.');

    expect(tagline).toBeDefined();
    expect(document.documentElement.lang).toBe('vi');
    expect(localStorage.getItem(LocalStorageKeys.LANGUAGE)).toBe('vi');
  });
});
