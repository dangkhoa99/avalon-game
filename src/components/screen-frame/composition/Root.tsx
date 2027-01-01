import React from 'react';

import { ScreenFrameClasses } from '../common/classes';

interface IProps {
  top: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  /** A secret screen: kept small and centred on a wide big screen. */
  isCompact?: boolean;
  /** The home screen: one centred group on a wide big screen. */
  isCentered?: boolean;
  /** The body's parts take their own places in the frame on a wide big screen. */
  isSplit?: boolean;
  className?: string;
}

export const Root: React.FC<IProps> = ({
  top,
  children,
  actions,
  isCompact,
  isCentered,
  isSplit,
  className,
}) => {
  return (
    <div data-screen-frame className={ScreenFrameClasses.phone()}>
      <main className={ScreenFrameClasses.screen({ isCompact, isCentered, className })}>
        <div className={ScreenFrameClasses.top({ isCompact })}>{top}</div>

        <div className={ScreenFrameClasses.body({ isCompact, isCentered, isSplit })}>
          {children}
        </div>

        {actions ? (
          <div className={ScreenFrameClasses.actions({ isCompact, isCentered })}>{actions}</div>
        ) : null}
      </main>
    </div>
  );
};
