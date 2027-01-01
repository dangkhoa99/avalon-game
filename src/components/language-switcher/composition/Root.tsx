import React from 'react';

import { Segmented } from '@/components/segmented';
import { Languages, LanguageSettings } from '@/constants';
import { useTranslation } from 'react-i18next';

export const Root: React.FC = () => {
  const { t, i18n } = useTranslation();

  const languages = LanguageSettings.ORDER;
  const current = i18n.resolvedLanguage;
  const language = Languages.isValid(current) ? current : LanguageSettings.DEFAULT;

  const handleChange = (index: number) => {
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
