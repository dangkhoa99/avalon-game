export class ScreenSize {
  /**
   * Calls `onChange` once the screen frame around the element has another size than it has now:
   * a resized window or a turned device moves the buttons away from the hand. Returns the stop.
   */
  static watch(opts: { element: Element; onChange: () => void }): () => void {
    const frame = opts.element.closest('[data-screen-frame]') ?? document.documentElement;

    const measure = () => {
      const box = frame.getBoundingClientRect();

      return `${Math.round(box.width)}x${Math.round(box.height)}`;
    };

    // Read now: a change before the observer's first report must count too.
    const start = measure();
    const observer = new ResizeObserver(() => {
      if (measure() !== start) {
        opts.onChange();
      }
    });

    observer.observe(frame);

    return () => {
      observer.disconnect();
    };
  }
}
