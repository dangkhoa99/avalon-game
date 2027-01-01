import React from 'react';

import { Phases } from '@/constants';
import { QuestRules, type TGameState } from '@/game';
import { Droplets, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';

/** One quest of the history: its teams, newest first, then the Lady. */
export const Quest: React.FC<{ game: TGameState; questIndex: number }> = ({ game, questIndex }) => {
  const { t } = useTranslation();
  const { proposals } = game.quests[questIndex];
  const isFailed = QuestRules.isFailed({ state: game, questIndex });
  const fails = QuestRules.getFailCount({ state: game, questIndex });

  const getName = (playerId: string) => {
    return TableView.getName({ state: game, playerId });
  };

  const ladyUses = game.lady?.uses.filter((use) => {
    return use.questIndex === questIndex;
  });
  const tries = [...proposals.entries()].toReversed();
  // A finished game may leave a quest without a result: nothing is running then.
  let result = game.phase === Phases.FINISHED ? '' : t('play.history.now');

  if (isFailed !== null) {
    result = t(isFailed ? 'play.history.fail' : 'play.history.success', { count: fails });
  }

  return (
    <section className="flex-none">
      <h2 className="font-heading text-xl leading-tight font-bold">
        {t('play.history.quest', { n: questIndex + 1 })}
        {result ? (
          <>
            , <span className="font-medium text-muted-foreground">{result}</span>
          </>
        ) : null}
      </h2>

      <ol>
        {tries.map(([index, proposal]) => {
          const yes = Object.values(proposal.votes).filter(Boolean).length;
          const no = Object.values(proposal.votes).length - yes;
          const isApproved = QuestRules.isApproved({ proposal });
          const against = game.players.filter((player) => {
            return !proposal.votes[player.id];
          });
          const Thumb = isApproved ? ThumbsUp : ThumbsDown;

          return (
            <li key={index} className="mt-2 border-t pt-2 wrap-anywhere">
              <p className="font-bold">
                {t('play.history.try', { n: index + 1, name: getName(proposal.leaderId) })}
              </p>

              <p>{`${t('play.history.team')} ${proposal.team.map(getName).join(', ')}`}</p>

              <p className="flex items-center gap-2">
                <Thumb aria-hidden="true" className="size-4.5 flex-none" />

                <span>
                  {t(isApproved ? 'play.history.approved' : 'play.history.rejected', { yes, no })}
                </span>
              </p>

              {against.length > 0 ? (
                <p className="text-muted-foreground">
                  {`${t('play.history.against')} ${against
                    .map((player) => {
                      return player.name;
                    })
                    .join(', ')}`}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {ladyUses?.map((use) => {
        return (
          <p key={use.targetId} className="mt-2 flex items-center gap-2 border-t pt-2">
            <Droplets aria-hidden="true" className="size-4.5 flex-none" />

            <span>
              {t('play.history.lady', {
                holder: getName(use.holderId),
                target: getName(use.targetId),
              })}
            </span>
          </p>
        );
      })}
    </section>
  );
};
