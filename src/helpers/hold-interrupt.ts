/**
 * What the other hand can do while something is held: press another mouse button, or Tab.
 * A second button sends no new `pointerdown`, only `mousedown`; a second finger sends the left
 * button, which is left alone. Listens only until stopped.
 */
export class HoldInterrupt {
  static watch(opts: { onInterrupt: () => void }): () => void {
    const handleMouse = (event: MouseEvent) => {
      if (event.button !== 0) {
        opts.onInterrupt();
      }
    };

    // On the page: what is held with a mouse or a finger need not have the focus.
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        opts.onInterrupt();
      }
    };

    document.addEventListener('mousedown', handleMouse, true);
    document.addEventListener('keydown', handleKey, true);

    return () => {
      document.removeEventListener('mousedown', handleMouse, true);
      document.removeEventListener('keydown', handleKey, true);
    };
  }
}
