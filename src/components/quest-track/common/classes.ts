import { cn } from '@/helpers/class-name';

export class QuestTrackClasses {
  static item(opts: { isNow: boolean }): string {
    return cn(
      'flex flex-col items-center gap-0.5 text-sm leading-tight text-muted-foreground',
      opts.isNow && 'font-extrabold text-foreground',
    );
  }

  static mark(opts: { isFailed: boolean | null }): string {
    return cn(
      'relative grid size-9 place-items-center rounded-full border-2 text-lg font-extrabold lining-nums',
      'tall:size-11 tall:text-xl',
      'big:size-[calc(44px*var(--k))] big:text-[length:calc(20px*var(--k))] big:[&>svg]:size-[calc(22px*var(--k))]',
      opts.isFailed === false && 'border-foreground bg-foreground text-background',
      opts.isFailed === true && 'border-dashed border-foreground text-foreground',
    );
  }

  static twice(): string {
    return cn(
      'absolute -right-1.75 -bottom-1.25 z-10 flex items-center rounded-lg px-0.75',
      'bg-foreground text-xs leading-4 text-background',
      'big:-right-[calc(7px*var(--k))] big:rounded-[1em] big:text-[length:max(12px*var(--k),15px)] big:leading-[1.3]',
    );
  }
}
