export interface WorldCupGroupTeamApiResponse {
  teamId: string;
  teamName: string;
  confederation: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  position: number;
  isQualified: boolean;
  isBestThird: boolean;
}

export interface WorldCupGroupApiResponse {
  group: string;
  teams: WorldCupGroupTeamApiResponse[];
}

export type WorldCupGroupsApiResponse = WorldCupGroupApiResponse[];

export interface CurrentWorldCupApiResponse {
  worldCupId?: string;
  edition?: number;
  status?: string;
  hasActiveFinal?: boolean;
  canResimulate?: boolean;
  canStartFinal?: boolean;
  selectedTeamId?: string;
  selectedTeamName?: string;
  finalHomeTeamId?: string;
  finalHomeTeamName?: string;
  finalAwayTeamId?: string;
  finalAwayTeamName?: string;
  finalMatchId?: string | null;
}

export type QualificationBadge = 'QUALIFIED' | 'BEST_THIRD' | 'NONE';

export interface GroupTeamRowItem {
  teamId: string;
  teamName: string;
  teamFlag: string;
  confederation: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  goalDifferenceLabel: string;
  points: number;
  position: number;
  isQualified: boolean;
  isBestThird: boolean;
  isSelectedTeam: boolean;
  qualificationBadge: QualificationBadge;
}

export interface GroupTableItem {
  group: string;
  matchesPlayed: number;
  hasBestThird: boolean;
  teams: GroupTeamRowItem[];
}

export interface GroupsScreenResponse {
  teamId: string;
  worldCupId: string | null;
  worldCupStatus: string | null;
  selectedGroup: string | null;
  groups: GroupTableItem[];
}
