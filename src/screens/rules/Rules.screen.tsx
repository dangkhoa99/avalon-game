import React, { useRef } from 'react';

import { AppHeader } from '@/components/app-header';
import { BackToTop } from '@/components/back-to-top';
import { ScreenFrame } from '@/components/screen-frame';
import { SideSeal } from '@/components/side-seal';
import { AppRoutes, SideKeys, Sides } from '@/constants';
import { cn } from '@/helpers/class-name';
import { useBack, useMoreBelow } from '@/hooks';
import { useTranslation } from 'react-i18next';
import { RulesContent } from './common/constants';
import { Roles } from './composition/Roles';
import { Bullets, Section } from './composition/Section';
import { TeamTable } from './composition/TeamTable';

export const RulesScreen: React.FC = () => {
  const { t } = useTranslation();
  const back = useBack({ to: AppRoutes.HOME });
  const scroller = useRef<HTMLElement>(null);
  const hasMore = useMoreBelow({ target: scroller });

  return (
    <ScreenFrame top={<AppHeader title={t('rules.title')} onBack={back} />}>
      <section
        ref={scroller}
        // Focusable, so the keyboard can scroll it.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label={t('rules.title')}
        className={cn(
          'min-h-0 flex-1 scroller pb-18 leading-snug -outline-offset-3 big:w-full big:max-w-180 big:self-center',
          hasMore && 'fade-more',
        )}
      >
        <p className="text-lg leading-tight text-pretty text-muted-foreground">
          {t('rules.intro')}
        </p>

        <Section title={t('rules.roles.title')}>
          <Roles />
        </Section>

        <Section title={t('rules.quest.title')}>
          <ol>
            {RulesContent.STEPS.map((step, index) => {
              return (
                <li key={step} className="flex gap-3 py-1.5">
                  <i
                    aria-hidden="true"
                    className="grid size-8 flex-none place-items-center rounded-full border-2 border-primary text-base font-extrabold not-italic lining-nums big:size-[calc(28px*var(--k))] big:text-[length:var(--floor)]"
                  >
                    {index + 1}
                  </i>

                  <p>
                    <b className="block text-lg leading-tight">{t(`rules.quest.${step}.title`)}</b>

                    {t(`rules.quest.${step}`)}
                  </p>
                </li>
              );
            })}
          </ol>
        </Section>

        <Section title={t('rules.table.title')}>
          <TeamTable />
        </Section>

        <Section title={t('rules.win.title')}>
          <ul className="mb-1.5 grid gap-2.5">
            {Sides.values().map((side) => {
              return (
                <li key={side} className="grid justify-items-start gap-1">
                  <span className="flex items-center gap-2 text-lg font-bold">
                    <SideSeal side={side} />

                    {t(SideKeys.WINS[side])}
                  </span>

                  <span>{t(SideKeys.WIN_RULE[side])}</span>
                </li>
              );
            })}
          </ul>

          <Bullets
            items={RulesContent.WAYS_TO_LOSE.map((way) => {
              return t(`rules.win.${way}`);
            })}
          />
        </Section>

        <Section title={t('rules.lady.title')}>
          <Bullets
            items={RulesContent.LADY.map((line) => {
              return t(`rules.lady.${line}`);
            })}
          />
        </Section>

        <Section title={t('rules.tips.title')}>
          <Bullets
            items={RulesContent.TIPS.map((tip) => {
              return t(`rules.tips.${tip}`);
            })}
          />
        </Section>
      </section>

      <BackToTop target={scroller} />
    </ScreenFrame>
  );
};
