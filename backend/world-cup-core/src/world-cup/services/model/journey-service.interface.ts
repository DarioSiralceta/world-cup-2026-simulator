
export interface TeamJourneyScreenResponse {
  worldCupId: string;
  teamName: string;
  worldCupStatus: string;
  stageReached: string;
  stageReachedSummary: string;
  matchesPlayed: number;
  champion: boolean;
  isFinalPending: boolean;
  eliminatedByTeamId: string | null;
  eliminatedByTeamName: string | null;
  matches: TeamJourneyMatchScreenResponse[]
}

export interface TeamJourneyMatchScreenResponse {
  stage: string;
  matchCode: string;
  goalsFor: number | null;
  goalsAgainst: number | null;
  isPending: boolean;
  rivalTeam: string;
  rivalTeamId: string;
  resolution: string;
  result: string;
}

export interface TeamJourneyApiResponse {
  worldCupId: string;
  teamId: string;
  teamName: string;
  lang: string;
  worldCupStatus: string;
  stageReached: string;
  isChampion: boolean;
  isFinalPending: boolean;
  eliminatedByTeamId: string | null;
  eliminatedByTeamName: string | null;
  summary: string;
  matches: TeamJourneyMatchApiItem[];
}

export interface TeamJourneyMatchApiItem {
  stage: string;
  matchCode: string;
  opponentTeamId: string;
  opponentTeamName: string;
  goalsFor: number | null;
  goalsAgainst: number | null;
  result: string;
  resolution: string;
  isPending: boolean;
}