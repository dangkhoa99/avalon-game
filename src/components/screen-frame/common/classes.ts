import { cn } from '@/helpers/class-name';

export class ScreenFrameClasses {
  static phone(): string {
    return cn('h-dvh w-full bg-background', '[container:phone/size]');
  }

  static screen(opts: { className?: string }): string {
    return cn(
      'relative mx-auto grid h-full max-w-120 grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-2',
      'pt-[calc(8px+env(safe-area-inset-top))] pr-[calc(12px+env(safe-area-inset-right))]',
      'pb-[calc(12px+env(safe-area-inset-bottom))] pl-[calc(12px+env(safe-area-inset-left))]',
      'tall:gap-3',
      '[@container_phone_(min-height:900px)]:my-[calc(50cqh-450px)] [@container_phone_(min-height:900px)]:h-225',
      'wide:max-w-215 wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:grid-rows-[auto_1fr] wide:gap-x-5',
      opts.className,
    );
  }

  static top(): string {
    return cn(
      '@container flex min-w-0 flex-col gap-1.5 tall:gap-2.5',
      'wide:col-start-1 wide:row-start-1',
    );
  }

  static body(): string {
    return cn(
      'relative col-start-1 row-start-2 flex min-h-0 min-w-0 flex-col [container:body/size]',
      'wide:col-start-2 wide:row-span-2 wide:row-start-1',
    );
  }

  static actions(): string {
    return cn(
      '@container flex min-w-0 flex-col gap-2',
      'wide:col-start-1 wide:row-start-2 wide:self-end',
    );
  }
}
