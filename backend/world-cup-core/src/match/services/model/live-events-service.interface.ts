export interface Team {
    id: string;
    name: string;
    strategy: string;
    formation: string;
    coachName: string;
    coachProfile: string;
}

export interface Summary {
    teamGoals: number;
    opponentGoals: number;
    teamYellowCards: number;
    teamRedCards: number;
    opponentYellowCards: number;
    opponentRedCards: number;
    totalGoals: number;
}

export interface EventItem {
    statId: number;
    minute: number;
    turn: number;
    eventType: string;
    zone: string;
    action?: string;
    teamId: string;
    teamName: string;
    playerName: string;
    playerPosition: string;
    cardType: string;
    isGoal: boolean;
    message: string;
    creationDate: string;
}

export interface LiveEventsResponse {
    matchId: string;
    isActive: boolean;
    isFinished: boolean;
    minute: number;
    turn: number;
    score: string;
    team: Team;
    opponent: Team;
    summary: Summary;
    events: EventItem[];
}

export interface CurrentMatchResponse {
    isPending: boolean;
    playerOfMatch: PlayerOfMatchResponse;

}

export interface PlayerOfMatchResponse {
    playerName: string;
    teamId: string;
    teamName: string;
}
