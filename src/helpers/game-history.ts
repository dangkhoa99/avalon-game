import { AppRoutes } from '@/constants';

export class GameHistory {
  /**
   * A game opened as the first entry gets home put under it, so the back button or gesture
   * of the phone lands there instead of leaving the app.
   */
  static ensureHomeBelow(): boolean {
    const { history, location } = window;

    if (location.pathname !== AppRoutes.PLAY || history.state?.idx > 0) {
      return false;
    }

    // The shape react-router keeps in `history.state`.
    history.replaceState({ idx: 0, key: 'home', usr: null }, '', AppRoutes.HOME);
    history.pushState({ idx: 1, key: 'game', usr: null }, '', AppRoutes.PLAY);

    return true;
  }
}
