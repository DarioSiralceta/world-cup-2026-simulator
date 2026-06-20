export enum WorldCupStatus
{
    READY_FOR_FINAL = 'READY_FOR_FINAL',
    ENDED = 'ENDED'
}

export interface WorldCupDataApiResponse {
    worldCupId: string;
    edition: number;            
    status: WorldCupStatus;
    hasActiveFinal: boolean;    
    canResimulate: boolean;     
    canStartFinal: boolean;     
    selectedTeamId: string;
    selectedTeamName: string;
    finalHomeTeamId: string;
    finalHomeTeamName: string;  
    finalAwayTeamId: string;    
    finalAwayTeamName: string;  
    finalMatchId: string;
    createdAt: string;          
    updatedAt: string;
}

export interface TeamStats {
  teamId: string;
  teamName: string;
}

export interface PlayerStats {
  playerName: string;
  teamId: string;
  teamName: string;
  value: number;
}

export interface CardsStats {
  totalYellowCards: number;
  totalRedCards: number;
}

export interface WorldCupStatsApiResponse {
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  champion: TeamStats;
  runnerUp: TeamStats;
  thirdPlace: TeamStats;
  fourthPlace: TeamStats;
  topScorers: PlayerStats[];
  topAssists: PlayerStats[];
  cards: CardsStats;
}

export interface WorldCupAwardApiResponse {
  code: string;
  winnerName: string;
  teamId: string;
  teamName: string;
  reason: string;
  goals: number;
  playerOfMatch: number;
  fairPlayPoints: number;
  yellowCards: number;
  redCards: number;
}