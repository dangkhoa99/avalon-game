import React from 'react';

import { PlayerCountRules, type TSetupAdvice, type TSetupProblem } from '@/constants';
import { Info, TriangleAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { RoleForm } from '../common/constants';

interface IProps {
  playerCount: number;
  problem: TSetupProblem | undefined;
  advice: TSetupAdvice | undefined;
}

const LINE = 'flex items-center gap-2 text-sm leading-tight';

/** A fixed two-line slot. A problem wins over an advice. */
export const Notice: React.FC<IProps> = ({ playerCount, problem, advice }) => {
  const { t } = useTranslation();
  const evil = PlayerCountRules.BY_PLAYER_COUNT[playerCount]?.evil ?? 0;

  return (
    <output className="flex min-h-[max(44px,2.4em)] items-center">
      {problem ? (
        <motion.p
          key={problem}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`${LINE} font-bold text-destructive`}
        >
          <TriangleAlert aria-hidden="true" className="size-5.5 flex-none" />

          {t(RoleForm.PROBLEMS[problem], { count: evil })}
        </motion.p>
      ) : null}

      {!problem && advice ? (
        <motion.p
          key={advice}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`${LINE} text-muted-foreground`}
        >
          <Info aria-hidden="true" className="size-5.5 flex-none" />

          {t(RoleForm.ADVICES[advice])}
        </motion.p>
      ) : null}
    </output>
  );
};
