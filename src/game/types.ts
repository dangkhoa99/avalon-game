import { type TKnowledgeReason, type TRole } from '@/constants';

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
