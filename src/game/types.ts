import {
  type ActionTypes,
  type Phases,
  type TKnowledgeReason,
  type TQuestCard,
  type TRole,
  type TSide,
  type WinReasons,
} from '@/constants';

export interface ISeat {
  id: string;
  name: string;
}

export interface IPlayer extends ISeat {
  role: TRole;
}

export interface IKnownPlayer {
  playerId: string;
  reason: TKnowledgeReason;
}

export interface IProposal {
  leaderId: string;
  team: string[];
  /** Player id to approval. */
  votes: Record<string, boolean>;
}

export interface IQuestRecord {
  proposals: IProposal[];
  /**
   * Player id to card, played by the approved team. Secret until the game is finished:
   * before that, show only `QuestRules.getFailCount`.
   */
  cards: Record<string, TQuestCard>;
}

export interface ILadyUse {
  questIndex: number;
  holderId: string;
  targetId: string;
}

/** The history is public, so a use never records what the holder saw. */
export interface ILady {
  firstHolderId: string;
  uses: ILadyUse[];
}

export interface IPlayerReveal {
  playerId: string;
  role: TRole;
  /** One entry per quest, `null` when the player was not on it. */
  cards: (TQuestCard | null)[];
}

/** Plain objects and arrays only: the state is saved as JSON. */
export interface IGameBase {
  /** In seat order, clockwise. */
  players: IPlayer[];
  leaderIndex: number;
  /** One entry per quest started; the last one is the current quest. */
  quests: IQuestRecord[];
  /** `null` when the Lady of the Lake is not in play. */
  lady: ILady | null;
}

export type TGameState = IGameBase &
  (
    | { phase: typeof Phases.REVEAL; confirmedIds: string[] }
    | { phase: typeof Phases.TEAM }
    | { phase: typeof Phases.VOTE; team: string[] }
    | { phase: typeof Phases.QUEST }
    | { phase: typeof Phases.QUEST_RESULT }
    | { phase: typeof Phases.LADY }
    | { phase: typeof Phases.LADY_RESULT; targetId: string }
    | { phase: typeof Phases.ASSASSINATION }
    | {
        phase: typeof Phases.FINISHED;
        winner: TSide;
        reason: typeof WinReasons.FIVE_REJECTIONS | typeof WinReasons.THREE_FAILED_QUESTS;
      }
    | {
        phase: typeof Phases.FINISHED;
        winner: TSide;
        reason: typeof WinReasons.MERLIN_ASSASSINATED | typeof WinReasons.MERLIN_SURVIVED;
        targetId: string;
      }
  );

export type TStateIn<Phase extends TGameState['phase']> = Extract<TGameState, { phase: Phase }>;

export type TGameAction =
  | { type: typeof ActionTypes.CONFIRM_REVEAL; playerId: string }
  | { type: typeof ActionTypes.PROPOSE_TEAM; team: readonly string[] }
  | { type: typeof ActionTypes.SUBMIT_VOTES; votes: Readonly<Record<string, boolean>> }
  | { type: typeof ActionTypes.PLAY_CARD; playerId: string; card: TQuestCard }
  | { type: typeof ActionTypes.CONTINUE }
  | { type: typeof ActionTypes.USE_LADY; playerId: string }
  | { type: typeof ActionTypes.ASSASSINATE; playerId: string };
