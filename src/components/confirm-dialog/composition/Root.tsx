import React, { useEffect, useRef } from 'react';

import { FreshButton } from '@/components/action-button';
import { AlertDialog } from '@base-ui/react/alert-dialog';

interface IProps {
  isOpen: boolean;
  title: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const Root: React.FC<IProps> = (props) => {
  const cancel = useRef<HTMLButtonElement>(null);
  // The dialog stays on screen while it closes: a second press must not confirm again.
  const isConfirmed = useRef(false);

  useEffect(() => {
    if (props.isOpen) {
      isConfirmed.current = false;
    }
  }, [props.isOpen]);

  const handleConfirm = () => {
    if (!isConfirmed.current) {
      isConfirmed.current = true;
      props.onConfirm();
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      props.onCancel();
    }
  };

  return (
    <AlertDialog.Root open={props.isOpen} onOpenChange={handleOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-overlay transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />

        <AlertDialog.Popup
          initialFocus={cancel}
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-32px)] w-[min(380px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-3xl border-[1.5px] bg-background px-4 pt-5 pb-4 text-center transition-[opacity,scale,translate] duration-200 ease-out-soft data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 big-window:w-130 big-window:px-6 big-window:pt-7 big-window:pb-6 big-window:text-xl"
        >
          <AlertDialog.Title className="font-heading text-2xl leading-tight font-bold text-balance break-words big-window:text-[length:2rem]">
            {props.title}
          </AlertDialog.Title>

          <AlertDialog.Description className="mt-2 mb-4.5 text-balance">
            {props.text}
          </AlertDialog.Description>

          <div className="flex gap-2">
            <FreshButton
              ref={cancel}
              variant="outline"
              className="min-w-0 flex-1 px-2"
              onPress={props.onCancel}
            >
              {props.cancelLabel}
            </FreshButton>

            <FreshButton
              variant={props.isDestructive ? 'destructive' : 'default'}
              className="min-w-0 flex-1 px-2"
              onPress={handleConfirm}
            >
              {props.confirmLabel}
            </FreshButton>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
