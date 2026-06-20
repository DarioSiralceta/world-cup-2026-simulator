import { PlayerOfMatchResponse, Summary } from "./live-events-service.interface";

export class LiveEventsModel {
    teamId: string;
    lang: string;
    matchId: string;
    isActive: boolean;
    isFinished: boolean;
    minute: number;
    turn: number;
    zone: string | null;
    zoneLabel: string;
    score: string;
    team: TeamModel;
    opponent: TeamModel;
    summary: Summary;
    playerOfMatch: PlayerOfMatchResponse | null;
    events: EventItemModel[];

  constructor(data: {
    teamId: string,
    lang: string,
    matchId: string,
    isActive: boolean,
    isFinished: boolean,
    minute: number,
    turn: number,
    zone: string | null,
    zoneLabel: string,
    score: string,
    team: TeamModel,
    opponent: TeamModel,
    summary: Summary,
    playerOfMatch: PlayerOfMatchResponse | null,
    events: EventItemModel[],
  }) {
    this.teamId = data.teamId;
    this.lang = data.lang;
    this.matchId = data.matchId;
    this.isActive = data.isActive;
    this.isFinished = data.isFinished;
    this.minute = data.minute;
    this.turn = data.turn;
    this.zone = data.zone;
    this.zoneLabel = data.zoneLabel;
    this.score = data.score;
    this.team = data.team;
    this.opponent = data.opponent;
    this.summary = data.summary;
    this.playerOfMatch = data.playerOfMatch;
    this.events = data.events;
  }
}

export class EventItemModel {
    statId: number;
    minute: number;
    minuteLabel: string;
    turn: number;
    type: string;
    style: string;
    text: string;
    teamId: string | null;
    teamName: string | null;
    playerName: string | null;

    constructor(data: {
        statId: number;
        minute: number;
        minuteLabel: string;
        turn: number;
        type: string;
        style: string;
        text: string;
        teamId: string | null;
        teamName: string | null;
        playerName: string | null;
    }) {
        this.statId = data.statId;
        this.minute = data.minute;
        this.minuteLabel = data.minuteLabel;
        this.turn = data.turn;
        this.type = data.type;
        this.style = data.style;
        this.text = data.text;
        this.teamId = data.teamId;
        this.teamName = data.teamName;
        this.playerName = data.playerName;
    }
}

export class TeamModel {
    id: string;
    name: string;
    flag: string;
    strategy: string;
    strategyLabel: string;
    formation: string;
    coachName: string;
    coachProfile: string;

    constructor(data: {
        id: string;
        name: string;
        flag: string;
        strategy: string;
        strategyLabel: string;
        formation: string;
        coachName: string;
        coachProfile: string;
    }) {
        this.id = data.id;
        this.name = data.name;
        this.flag = data.flag;
        this.strategy = data.strategy;
        this.strategyLabel = data.strategyLabel;
        this.formation = data.formation;
        this.coachName = data.coachName;
        this.coachProfile = data.coachProfile;
    }

}