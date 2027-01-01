import React from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Languages, LanguageSettings } from '@/constants';
import { useTranslation } from 'react-i18next';

export const Root: React.FC = () => {
  const { t, i18n } = useTranslation();

  const current = i18n.resolvedLanguage;
  const language = Languages.isValid(current) ? current : LanguageSettings.DEFAULT;

  const handleChange = (next: string | null) => {
    if (Languages.isValid(next)) {
      i18n.changeLanguage(next).catch(reportError);
    }
  };

  return (
    <Select items={LanguageSettings.LABELS} value={language} onValueChange={handleChange}>
      <SelectTrigger aria-label={t('language.label')}>
        <SelectValue translate="no" />
      </SelectTrigger>

      <SelectContent>
        {Languages.values().map((value) => {
          return (
            <SelectItem key={value} value={value} translate="no">
              {LanguageSettings.LABELS[value]}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};
