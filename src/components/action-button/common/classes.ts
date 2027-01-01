import { cn } from '@/helpers/class-name';
import { ButtonLooks, type TButtonLook } from './types';

export class ActionButtonClasses {
  /** The base Button sets `outline-none`, so the style has to be named again. */
  private static readonly FOCUS =
    'focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

  static root(opts: { variant?: TButtonLook; className?: string }): string {
    return cn(
      'h-auto min-h-13 rounded-full px-4 py-1 short:min-h-12 big:min-h-[min(52px*var(--k,1),84px)]',
      'text-center text-lg leading-tight font-extrabold whitespace-normal',
      'transition-[transform,background-color,color,border-color] duration-150',
      'active:scale-97 motion-reduce:active:scale-100',
      ActionButtonClasses.FOCUS,
      'disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100',
      'hover:bg-[color-mix(in_srgb,var(--primary)_86%,var(--foreground))]',
      opts.variant === ButtonLooks.OUTLINE &&
        'border-input bg-transparent text-base font-bold hover:border-foreground hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent',
      opts.variant === ButtonLooks.DESTRUCTIVE &&
        'bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-destructive',
      opts.className,
    );
  }

  static icon(): string {
    return cn(
      'size-11 flex-none rounded-full border-0 bg-transparent dark:bg-transparent',
      'hover:bg-card dark:hover:bg-card big:size-12',
      'transition-[transform,background-color,color] active:scale-97',
      ActionButtonClasses.FOCUS,
      'disabled:text-border disabled:opacity-100',
      "[&_svg:not([class*='size-'])]:size-6 big:[&_svg:not([class*='size-'])]:size-7",
    );
  }
}
