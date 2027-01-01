import { cn } from '@/helpers/class-name';

export class HomeClasses {
  static root(): string {
    return cn('mx-auto flex min-h-dvh max-w-md flex-col', 'px-5 py-3');
  }

  static header(): string {
    return 'flex items-center justify-end gap-2';
  }

  static main(): string {
    return cn('flex flex-1 flex-col items-center justify-center gap-5', 'text-center');
  }

  static title(): string {
    return 'text-5xl font-extrabold tracking-tight';
  }
}
