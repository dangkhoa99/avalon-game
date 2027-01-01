import React from 'react';

import { PressWait, useSettled } from '@/components/action-button';
import { Segmented } from '@/components/segmented';
import { Languages, LanguageSettings } from '@/constants';
import { useTranslation } from 'react-i18next';

export const Root: React.FC = () => {
  const { t, i18n } = useTranslation();

  const languages = LanguageSettings.ORDER;
  const current = i18n.resolvedLanguage;
  const language = Languages.isValid(current) ? current : LanguageSettings.DEFAULT;

  // The second tap on a Back arrow lands here.
  const isSettled = useSettled({ milliseconds: PressWait.GUARD });

  const handleChange = (index: number) => {
    if (!isSettled()) {
      return;
    }

    i18n.changeLanguage(languages[index]).catch(reportError);
  };

  return (
    <Segmented
      label={t('language.label')}
      items={languages.map((value) => {
        return { label: LanguageSettings.LABELS[value], name: LanguageSettings.LABELS[value] };
      })}
      value={languages.indexOf(language)}
      onChange={handleChange}
    />
  );
};
