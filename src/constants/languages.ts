import { ConstClass, type TConstValue } from '@/common';

export class Languages extends ConstClass {
  static readonly EN = 'en';
  static readonly VI = 'vi';
}

export type TLanguage = TConstValue<typeof Languages>;

export class LanguageSettings {
  /** The order of the switch. */
  static readonly ORDER: readonly TLanguage[] = [Languages.VI, Languages.EN];

  static readonly DEFAULT: TLanguage = Languages.EN;

  static readonly LABELS: Record<TLanguage, string> = {
    [Languages.EN]: 'English',
    [Languages.VI]: 'Tiếng Việt',
  };
}
