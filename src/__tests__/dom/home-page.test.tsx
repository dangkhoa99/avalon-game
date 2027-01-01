import App from '@/App';
import { STORAGE } from '@/const/storage';
import { DARK_CLASS, DEFAULT_THEME } from '@/const/theme';
import i18n from '@/i18n';
import { useSettingsStore } from '@/store/settingsStore';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test } from 'bun:test';

beforeEach(async () => {
  await i18n.changeLanguage('en');
  useSettingsStore.setState({ theme: DEFAULT_THEME });
});

describe('home page', () => {
  test('the theme button switches the page to light and remembers it', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));

    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(false);
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeDefined();
    expect(localStorage.getItem(STORAGE.SETTINGS_KEY)).toContain('"theme":"light"');
  });

  test('choosing Vietnamese translates the page and remembers it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('combobox', { name: 'Language' }));
    await user.click(await screen.findByRole('option', { name: 'Tiếng Việt' }));

    expect(await screen.findByText('Game suy luận ẩn vai cho 5–10 người.')).toBeDefined();
    expect(document.documentElement.lang).toBe('vi');
    expect(localStorage.getItem(STORAGE.LANGUAGE_KEY)).toBe('vi');
  });
});
