import { i18n } from '@/i18n';
import { useSetupStore } from '@/stores';
import { act, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { openApp, resetApp } from '../helpers/app';
import { readPage } from '../helpers/play';

beforeEach(async () => {
  await resetApp();
});

const NAMES = ['An', '', 'Nguyễn Hoàng Bảo Trâm', 'Dũng', 'Em'];

const openSeats = async () => {
  await i18n.changeLanguage('vi');
  const seats = NAMES.map((name, index) => {
    return { id: `seat-${index + 1}`, name, isTouched: true };
  });
  useSetupStore.setState({ seats });
  const { user } = openApp({ path: '/setup' });
  const tab = screen.getByRole('button', { name: 'Chỗ ngồi' });
  await user.click(tab);

  return { user };
};

/** dnd-kit listens for the next key only after a tick. */
const tick = async () => {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
  });
};

const getHandle = (name: string) => {
  return screen.getByRole('button', { name: `Kéo ${name} đến chỗ khác` });
};

const ENGLISH = /draggable|sortable|droppable|space bar|picked up|was dropped|seat-\d/i;

describe('seat handles for a screen reader', () => {
  test('describe themselves in the language of the app', async () => {
    await openSeats();
    const handle = getHandle('An');

    expect(handle.getAttribute('aria-roledescription')).toBe('vị trí kéo được');
    const help = document.getElementById(handle.getAttribute('aria-describedby') ?? '');
    expect(help?.textContent).toBe('Kéo để đổi chỗ, hoặc dùng nút lên và xuống.');
    expect(readPage()).not.toMatch(ENGLISH);
  });

  test.each([
    ['An', 'An', 1],
    ['2', '2', 2],
    ['Nguyễn Hoàng B…', 'Nguyễn Hoàng B…', 3],
  ])('%s is announced by name and seat, never by id', async (label, spoken, seat) => {
    const { user } = await openSeats();
    getHandle(label).focus();

    await user.keyboard(' ');
    await tick();
    expect(document.querySelector('[id^="DndLiveRegion"]')?.textContent).not.toMatch(ENGLISH);
    expect(readPage()).toContain(`${spoken}: chỗ `);
    await user.keyboard('{Escape}');
    await tick();

    expect(readPage()).toContain(`${spoken} ở lại chỗ ${seat}`);
    expect(readPage()).not.toMatch(ENGLISH);
  });

  test('a drop says which seat the player now has', async () => {
    const { user } = await openSeats();
    getHandle('Dũng').focus();

    await user.keyboard(' ');
    await tick();
    await user.keyboard(' ');
    await tick();

    const order = useSetupStore.getState().seats.map((seat) => {
      return seat.name;
    });
    expect(readPage()).toContain(`Dũng ngồi chỗ ${order.indexOf('Dũng') + 1}`);
    expect(readPage()).not.toMatch(ENGLISH);
  });
});
