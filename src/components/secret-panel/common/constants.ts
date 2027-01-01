import { KnowledgeReasons, Roles, type TKnowledgeReason, type TRole } from '@/constants';

export class SecretTexts {
  static readonly UNKNOWN = 'play.reveal.known.unknown';

  static readonly KNOWN: Record<TKnowledgeReason, string> = {
    [KnowledgeReasons.EVIL]: 'play.reveal.known.evil',
    [KnowledgeReasons.MERLIN]: 'play.reveal.known.merlin',
    [KnowledgeReasons.MERLIN_OR_MORGANA]: 'play.reveal.known.merlinOrMorgana',
    [KnowledgeReasons.FELLOW_EVIL]: 'play.reveal.known.fellowEvil',
  };

  static readonly ABOUT: Record<TRole, string> = {
    [Roles.MERLIN]: 'play.reveal.about.merlin',
    [Roles.PERCIVAL]: 'play.reveal.about.percival',
    [Roles.SERVANT]: 'play.reveal.about.servant',
    [Roles.ASSASSIN]: 'play.reveal.about.assassin',
    [Roles.MORGANA]: 'play.reveal.about.morgana',
    [Roles.MORDRED]: 'play.reveal.about.mordred',
    [Roles.OBERON]: 'play.reveal.about.oberon',
    [Roles.MINION]: 'play.reveal.about.minion',
  };

  /** Which roles are in the game is public: these lines change when one is not. */
  static readonly ABOUT_WITHOUT: Partial<Record<TRole, { role: TRole; key: string }>> = {
    [Roles.MERLIN]: { role: Roles.MORDRED, key: 'play.reveal.about.merlin.withoutMordred' },
    [Roles.PERCIVAL]: { role: Roles.MORGANA, key: 'play.reveal.about.percival.withoutMorgana' },
    [Roles.MORGANA]: { role: Roles.PERCIVAL, key: 'play.reveal.about.morgana.withoutPercival' },
  };
}
