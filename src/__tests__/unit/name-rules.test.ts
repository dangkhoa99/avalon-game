import { ApplicationError } from '@/common';
import { NameProblems, type TNameProblem } from '@/constants';
import { GameCreator, NameRules } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GameBuilder } from '../helpers/game';

const { EMPTY, TOO_LONG, DUPLICATE } = NameProblems;

const problemsOf = (...names: string[]) => {
  return NameRules.getProblems({ names });
};

describe('the clean form', () => {
  test.each([
    ['  An  ', 'An'],
    ['An   Bình', 'An Bình'],
    ['   ', ''],
    ['Hòa'.normalize('NFD'), 'Hòa'.normalize('NFC')],
  ])('%p becomes %p', (name, clean) => {
    expect(NameRules.clean({ name })).toBe(clean);
  });
});

describe('length', () => {
  test.each([
    ['composed', 'NFC'],
    ['decomposed', 'NFD'],
  ])('14 %s Vietnamese characters fit, 15 do not', (_, form) => {
    const fits = 'Nguyễn Thị Huệ'.normalize(form);
    const tooLong = 'Nguyễn Thị Huệễ'.normalize(form);

    expect(NameRules.getLength({ name: fits })).toBe(14);
    expect(NameRules.getLength({ name: tooLong })).toBe(15);
    expect(problemsOf(fits, tooLong)).toEqual([[], [TOO_LONG]]);
  });

  test('an emoji counts as one', () => {
    expect(NameRules.getLength({ name: 'An 👨‍👩‍👧' })).toBe(4);
  });

  test('spaces at the ends and doubled spaces do not count', () => {
    expect(NameRules.getLength({ name: '  An   Bình  ' })).toBe(7);
  });
});

describe('problems of a list', () => {
  test('a good list has none', () => {
    expect(problemsOf('An', 'Bình', 'Hoa', 'Hòa', 'Dũng')).toEqual([[], [], [], [], []]);
  });

  test('only spaces is empty, and empty names are not called the same', () => {
    expect(problemsOf('   ', '')).toEqual([[EMPTY], [EMPTY]]);
  });

  test.each<[string, string]>([
    ['an', 'AN'],
    [' An  Bình', 'an bình '],
    ['Hòa'.normalize('NFC'), 'Hòa'.normalize('NFD')],
  ])('%p and %p are the same name', (first, second) => {
    expect(problemsOf(first, second)).toEqual([[DUPLICATE], [DUPLICATE]]);
  });

  test('every player of a name used three times is reported, in order', () => {
    const expected: TNameProblem[][] = [[DUPLICATE], [], [DUPLICATE], [DUPLICATE]];

    expect(problemsOf('An', 'Bình', 'an', 'AN')).toEqual(expected);
  });

  test('a name may have two problems', () => {
    const long = 'a'.repeat(15);

    expect(problemsOf(long, long)).toEqual([
      [TOO_LONG, DUPLICATE],
      [TOO_LONG, DUPLICATE],
    ]);
  });
});

describe('creating a game', () => {
  const create = (names: string[]) => {
    const seats = GameBuilder.buildSeats({ count: names.length }).map((seat, index) => {
      return { ...seat, name: names[index] };
    });

    return GameCreator.create({ seats, optionalRoles: [], rng: GameBuilder.buildRng({ seed: 1 }) });
  };

  test('stores the clean names', () => {
    const state = create(['  An ', 'Bình   Minh', 'Chi', 'Dũng', 'Hòa'.normalize('NFD')]);

    expect(
      state.players.map((player) => {
        return player.name;
      }),
    ).toEqual(['An', 'Bình Minh', 'Chi', 'Dũng', 'Hòa'.normalize('NFC')]);
  });

  test.each([[''], ['a'.repeat(15)], ['an']])('refuses a list with %p', (bad) => {
    expect(() => {
      return create(['An', 'Bình', 'Chi', 'Dũng', bad]);
    }).toThrow(ApplicationError);
  });
});
