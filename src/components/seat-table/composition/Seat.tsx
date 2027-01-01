import React from 'react';

import { cn } from '@/helpers/class-name';
import { Crown, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeatClasses } from '../common/classes';
import { SeatPlaces } from '../common/geometry';
import { type TSeatMark } from '../common/types';

interface IProps {
  name: string;
  isLeader?: boolean;
  /** The badge on the right, with the words a screen reader gets for it. */
  badge?: { icon: LucideIcon; label: string };
  isPicked?: boolean;
  isMember?: boolean;
  isAgainst?: boolean;
  /** A line under the name, and the seat cannot be chosen; a tap still says why. */
  refusal?: string;
  mark?: TSeatMark;
  /** A button when set. */
  onPress?: () => void;
}

export const Seat: React.FC<IProps> = (props) => {
  const { t } = useTranslation();
  const { name, isLeader, badge, onPress } = props;
  const hasBadge = Boolean(isLeader ?? badge);
  const Badge = badge?.icon;

  const content = (
    <>
      <span
        className={cn(
          SeatClasses.name(),
          hasBadge && 'mt-2 big:mt-[calc(8px*var(--k))]',
          props.refusal && 'line-clamp-1 whitespace-nowrap',
        )}
        style={{
          // Above a note the whole name stays on one line.
          '--length': props.refusal ? name.length : SeatPlaces.getLineLength({ name }),
          '--room': hasBadge ? '12px' : '8px',
        }}
      >
        {name}
      </span>

      {props.refusal ? (
        <small className="text-[length:min(var(--text-xs),4cqw)] font-medium">
          {props.refusal}
        </small>
      ) : null}

      {isLeader ? (
        <span aria-hidden="true" className={cn(SeatClasses.badge(), '-left-0.75')}>
          <Crown className="size-3.25" />
        </span>
      ) : null}

      {Badge ? (
        <span
          aria-hidden="true"
          className={cn(
            SeatClasses.badge(),
            '-right-0.75',
            props.isAgainst && 'bg-background text-foreground ring-foreground',
          )}
        >
          <Badge className="size-3.25" />
        </span>
      ) : null}

      {isLeader ? <span className="sr-only">, {t('play.seat.leader')}</span> : null}

      {props.isMember ? <span className="sr-only">, {t('play.seat.onTeam')}</span> : null}

      {badge ? <span className="sr-only">, {badge.label}</span> : null}
    </>
  );

  if (!onPress) {
    return <div className={SeatClasses.root({ ...props, isRefused: false })}>{content}</div>;
  }

  return (
    <button
      type="button"
      aria-pressed={props.refusal ? undefined : (props.isPicked ?? props.isAgainst ?? false)}
      aria-disabled={props.refusal ? true : undefined}
      onClick={onPress}
      className={cn(
        SeatClasses.root({ ...props, isRefused: Boolean(props.refusal) }),
        'active:scale-97 motion-reduce:active:scale-100',
        !props.refusal && 'hover:border-foreground',
      )}
    >
      {content}
    </button>
  );
};
