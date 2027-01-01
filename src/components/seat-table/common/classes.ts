import { cn } from '@/helpers/class-name';
import { SeatMarks, type TSeatMark } from './types';

export class SeatClasses {
  private static readonly MARKS: Record<TSeatMark, string> = {
    [SeatMarks.OTHER]: 'border-muted text-muted-foreground',
    [SeatMarks.NAMED]:
      'animate-[beat_600ms_ease-in-out_300ms_2] border-primary bg-primary text-primary-foreground motion-reduce:animate-none',
    [SeatMarks.HIT]: 'border-foreground bg-foreground text-background',
    [SeatMarks.MISS]: 'border-dashed border-foreground bg-transparent text-foreground',
  };

  static root(opts: {
    isPicked?: boolean;
    isMember?: boolean;
    isAgainst?: boolean;
    isRefused?: boolean;
    mark?: TSeatMark;
  }): string {
    return cn(
      'relative flex size-full flex-col items-center justify-center rounded-[14px] border-[1.5px] border-input bg-secondary px-0.75 text-center leading-none font-bold text-secondary-foreground',
      'transition-[transform,background-color,color,border-color] duration-150',
      'big:rounded-[calc(14px*var(--k))] big:border-2',
      opts.isPicked && 'border-primary bg-primary text-primary-foreground',
      opts.isMember && 'border-primary ring-[1.5px] ring-primary ring-inset',
      opts.isAgainst && 'bg-foreground text-background',
      opts.isAgainst && !opts.isMember && 'border-foreground',
      opts.isRefused && 'border-dashed bg-background text-muted-foreground',
      opts.mark && this.MARKS[opts.mark],
    );
  }

  /** Sized by the longest line, so no name is cut. */
  static name(): string {
    return cn(
      // Vietnamese stacks accents: a tighter line or less padding cuts them off.
      'line-clamp-2 py-0.5 leading-[1.12] text-balance wrap-anywhere',
      'text-[length:min(var(--text-xl),calc((var(--seat)-var(--room))/2.25),calc((31.5cqw-9px)/(var(--length)*0.53)))]',
    );
  }

  static badge(): string {
    return cn(
      'absolute -top-3 grid size-5 place-items-center rounded-full',
      'bg-foreground text-background ring-2 ring-background',
      'big:-top-[calc(var(--badge)*0.55)] big:size-(--badge) big:[--badge:min(22px*var(--k),var(--seat)*0.4)]',
      'big:[&>svg]:size-[calc(var(--badge)*0.65)]',
    );
  }
}
