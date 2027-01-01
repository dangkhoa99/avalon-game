import { cn } from '@/helpers/class-name';

export class ScreenFrameClasses {
  static phone(): string {
    return cn('h-dvh w-full bg-background', '[container:phone/size]');
  }

  static screen(opts: { isCompact?: boolean; isCentered?: boolean; className?: string }): string {
    return cn(
      'screen relative mx-auto grid h-full max-w-120 grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-2',
      'pt-[calc(8px+env(safe-area-inset-top))] pr-[calc(12px+env(safe-area-inset-right))]',
      'pb-[calc(12px+env(safe-area-inset-bottom))] pl-[calc(12px+env(safe-area-inset-left))]',
      'tall:gap-3',
      '[@container_phone_(min-height:900px)_and_(width<700px)]:my-[calc(50cqh-450px)] [@container_phone_(min-height:900px)_and_(width<700px)]:h-225',
      'big:max-w-170 big:gap-4 big:pt-[calc(20px+env(safe-area-inset-top))] big:pr-[calc(24px+env(safe-area-inset-right))]',
      'big:pb-[calc(24px+env(safe-area-inset-bottom))] big:pl-[calc(24px+env(safe-area-inset-left))] huge:max-w-210',
      // Two columns: the title and the buttons on the left, the body on the whole right.
      'spread:max-w-420 spread:grid-cols-[minmax(300px,5fr)_minmax(0,8fr)] spread:grid-rows-[auto_minmax(0,1fr)_auto]',
      'spread:gap-x-[clamp(24px,4cqw,64px)] spread:gap-y-0 spread:pt-[calc(24px+env(safe-area-inset-top))]',
      'spread:pr-[calc(clamp(24px,3cqw,56px)+env(safe-area-inset-right))] spread:pb-[calc(28px+env(safe-area-inset-bottom))]',
      'spread:pl-[calc(clamp(24px,3cqw,56px)+env(safe-area-inset-left))]',
      // Secret screens stay small in the middle, the panel next to the hand that holds.
      opts.isCompact && 'spread:max-w-270 spread:grid-rows-[1fr_1.2fr]',
      'wide:max-w-215 wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:grid-rows-[auto_1fr] wide:gap-x-5',
      // One centred group with empty rows around it, as wide as the frame.
      opts.isCentered &&
        'spread:max-w-none spread:grid-cols-1 spread:grid-rows-[auto_minmax(0,1fr)_auto_auto_minmax(0,1.3fr)]',
      opts.className,
    );
  }

  static top(opts: { isCompact?: boolean }): string {
    return cn(
      '@container flex min-w-0 flex-col gap-1.5 tall:gap-2.5',
      'wide:col-start-1 wide:row-start-1',
      'big:gap-[calc(10px*var(--k))] spread:col-start-1 spread:row-start-1 spread:gap-[calc(16px*var(--k))]',
      opts.isCompact && 'spread:self-end',
    );
  }

  static body(opts: { isCompact?: boolean; isCentered?: boolean; isSplit?: boolean }): string {
    return cn(
      'relative col-start-1 row-start-2 flex min-h-0 min-w-0 flex-col [container:body/size]',
      'wide:col-start-2 wide:row-span-2 wide:row-start-1',
      'spread:col-start-2 spread:row-span-3 spread:row-start-1',
      opts.isCompact && 'spread:row-span-2',
      opts.isSplit && 'spread:contents',
      // Only its width is a container here, so that `cqh` is the screen's.
      opts.isCentered &&
        'spread:[container-type:inline-size] spread:col-start-1 spread:row-span-1 spread:row-start-3',
    );
  }

  static actions(opts: { isCompact?: boolean; isCentered?: boolean }): string {
    return cn(
      '@container flex min-w-0 flex-col gap-2',
      'wide:col-start-1 wide:row-start-2 wide:self-end',
      'spread:col-start-1 spread:row-start-3',
      opts.isCompact && 'spread:row-start-2 spread:mt-9 spread:self-start',
      opts.isCentered &&
        'spread:row-start-4 spread:mt-[calc(20px*var(--k))] spread:w-[min(340px*var(--k),520px)] spread:justify-self-center',
    );
  }
}
