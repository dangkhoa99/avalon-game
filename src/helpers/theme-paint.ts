import { Themes, ThemeSettings, type TTheme } from '@/constants';

export class ThemePaint {
  /** Puts the theme on <html> and keeps the browser's theme-color in sync. */
  static apply(opts: { theme: TTheme }): void {
    const root = document.documentElement;
    root.classList.toggle(ThemeSettings.DARK_CLASS, opts.theme === Themes.DARK);

    const background = getComputedStyle(root)
      .getPropertyValue(ThemeSettings.BACKGROUND_VARIABLE)
      .trim();

    if (background) {
      document.querySelector(ThemeSettings.COLOR_META)?.setAttribute('content', background);
    }
  }
}
