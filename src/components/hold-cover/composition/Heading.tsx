import React from 'react';

import { useTranslation } from 'react-i18next';

/** Short names are sized as if they had this many letters. */
const NAME_WIDTH = { letters: 4 };

/** "Pass the phone to" and the name, as large as the width allows. */
export const CoverHeading: React.FC<{ name: string; note?: string }> = ({ name, note }) => {
  const { t } = useTranslation();
  const length = Math.max(name.length, NAME_WIDTH.letters);

  return (
    <>
      <h1 className="text-center font-heading text-lg leading-tight font-medium text-muted-foreground big:text-2xl">
        {t('play.cover.passTo')}{' '}
        <b
          key={name}
          className="block animate-[rise_320ms_ease-out] text-[length:min(3.75rem,calc(100cqi/(var(--length)*0.55)))] leading-[1.07] font-extrabold whitespace-nowrap text-foreground big:text-[length:min(72px*var(--k),100cqi/(var(--length)*0.55))] big:leading-[calc(84px*var(--k))]"
          style={{ '--length': length }}
        >
          {name}
        </b>
      </h1>

      {note ? <p className="text-center text-muted-foreground">{note}</p> : null}
    </>
  );
};
