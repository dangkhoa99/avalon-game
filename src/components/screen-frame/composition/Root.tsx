import React from 'react';

import { ScreenFrameClasses } from '../common/classes';

interface IProps {
  top: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const Root: React.FC<IProps> = ({ top, children, actions, className }) => {
  return (
    <div className={ScreenFrameClasses.phone()}>
      <main className={ScreenFrameClasses.screen({ className })}>
        <div className={ScreenFrameClasses.top()}>{top}</div>

        <div className={ScreenFrameClasses.body()}>{children}</div>

        {actions ? <div className={ScreenFrameClasses.actions()}>{actions}</div> : null}
      </main>
    </div>
  );
};
