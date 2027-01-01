/** `index.html` reads SETTINGS before the app loads; change both together. */
export class LocalStorageKeys {
  static readonly SETTINGS = 'avalon:settings';
  static readonly LANGUAGE = 'avalon:lang';
  static readonly SETUP = 'avalon:setup';
}

/** Keys in IndexedDB. */
export class DatabaseKeys {
  static readonly GAME = 'avalon:game';
}
