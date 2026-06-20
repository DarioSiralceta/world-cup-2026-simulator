import { ApiProperty } from '@nestjs/swagger';

export class HistoricalPodiumTeamItem {
  @ApiProperty({ description: 'The unique ID of the team', example: 'team_arg' })
  public teamId: string;

  @ApiProperty({ description: 'The name of the team country', example: 'Argentina' })
  public teamName: string;

  @ApiProperty({ description: 'The URL or emoji of the team flag', example: '🇦🇷' })
  public flag: string;

  @ApiProperty({ description: 'Indicates if the item has valid data', example: true })
  public hasData: boolean;

  constructor(data: Partial<HistoricalPodiumTeamItem>) {
    this.teamId = data.teamId ?? '';
    this.teamName = data.teamName ?? '';
    this.flag = data.flag ?? '';
    this.hasData = data.hasData ?? false;
  }
}

export class HistoricalPlayerHighlightItem {
  @ApiProperty({ description: 'The full name of the player', example: 'Lionel Messi' })
  public playerName: string;

  @ApiProperty({ description: 'The unique ID of the player team', example: 'team_arg' })
  public teamId: string;

  @ApiProperty({ description: 'The name of the national team', example: 'Argentina' })
  public teamName: string;

  @ApiProperty({ description: 'The team flag icon or emoji', example: '🇦🇷' })
  public teamFlag: string;

  @ApiProperty({ description: 'The statistical metric value achieved', example: 6 })
  public value: number;

  @ApiProperty({ description: 'Indicates if the item has valid data', example: true })
  public hasData: boolean;

  constructor(data: Partial<HistoricalPlayerHighlightItem>) {
    this.playerName = data.playerName ?? '';
    this.teamId = data.teamId ?? '';
    this.teamName = data.teamName ?? '';
    this.teamFlag = data.teamFlag ?? '';
    this.value = data.value ?? 0;
    this.hasData = data.hasData ?? false;
  }
}

export class HistoricalFairPlayHighlightItem {
  @ApiProperty({ description: 'The unique ID of the team', example: 'team_bel' })
  public teamId: string;

  @ApiProperty({ description: 'The name of the national team', example: 'Belgium' })
  public teamName: string;

  @ApiProperty({ description: 'The team flag icon or emoji', example: '🇧🇪' })
  public teamFlag: string;

  @ApiProperty({ description: 'Fair play points accrued', example: 120 })
  public fairPlayPoints: number;

  @ApiProperty({ description: 'Total yellow cards issued to the team', example: 4 })
  public yellowCards: number;

  @ApiProperty({ description: 'Total red cards issued to the team', example: 0 })
  public redCards: number;

  @ApiProperty({ description: 'Indicates if the item has valid data', example: true })
  public hasData: boolean;

  constructor(data: Partial<HistoricalFairPlayHighlightItem>) {
    this.teamId = data.teamId ?? '';
    this.teamName = data.teamName ?? '';
    this.teamFlag = data.teamFlag ?? '';
    this.fairPlayPoints = data.fairPlayPoints ?? 0;
    this.yellowCards = data.yellowCards ?? 0;
    this.redCards = data.redCards ?? 0;
    this.hasData = data.hasData ?? false;
  }
}

export class HistoricalWorldCupItem {
  @ApiProperty({ description: 'The unique UUID of the historical World Cup', example: 'wc_092aec9f' })
  public worldCupId: string;

  @ApiProperty({ description: 'The short code identifier of the World Cup', example: 'WC2026' })
  public worldCupIdShort: string;

  @ApiProperty({ description: 'Timestamp when the final concluded', example: '2026-05-23T03:22:07.000Z', nullable: true })
  public finalPlayedAt: string | null;

  @ApiProperty({ description: 'The edition number of the tournament', example: 23 })
  public edition: number;

  @ApiProperty({ description: 'The formatted title of the edition', example: 'Mundial 2026' })
  public editionLabel: string;

  @ApiProperty({ description: 'The technical status of the tournament', example: 'ENDED' })
  public status: string;

  @ApiProperty({ description: 'The localized label of the tournament status', example: 'Finalizado' })
  public statusLabel: string;

  @ApiProperty({ type: () => HistoricalPodiumTeamItem })
  public champion: HistoricalPodiumTeamItem;

  @ApiProperty({ type: () => HistoricalPodiumTeamItem })
  public runnerUp: HistoricalPodiumTeamItem;

  @ApiProperty({ type: () => HistoricalPodiumTeamItem })
  public thirdPlace: HistoricalPodiumTeamItem;

  @ApiProperty({ type: () => HistoricalPodiumTeamItem })
  public fourthPlace: HistoricalPodiumTeamItem;

  @ApiProperty({ description: 'Total matches played', example: 104 })
  public totalMatches: number;

  @ApiProperty({ description: 'Total goals scored', example: 276 })
  public totalGoals: number;

  @ApiProperty({ description: 'Average goals per match', example: 2.65 })
  public avgGoalsPerMatch: number;

  @ApiProperty({ description: 'Total yellow cards issued', example: 109 })
  public yellowCards: number;

  @ApiProperty({ description: 'Total red cards issued', example: 19 })
  public redCards: number;

  @ApiProperty({ type: () => HistoricalPlayerHighlightItem })
  public topScorer: HistoricalPlayerHighlightItem;

  @ApiProperty({ type: () => HistoricalPlayerHighlightItem })
  public topAssist: HistoricalPlayerHighlightItem;

  @ApiProperty({ type: () => HistoricalFairPlayHighlightItem })
  public fairPlay: HistoricalFairPlayHighlightItem;

  @ApiProperty({ type: () => HistoricalFairPlayHighlightItem })
  public worstFairPlay: HistoricalFairPlayHighlightItem;

  constructor(data: Partial<HistoricalWorldCupItem>) {
    this.worldCupId = data.worldCupId ?? '';
    this.worldCupIdShort = data.worldCupIdShort ?? '';
    this.finalPlayedAt = data.finalPlayedAt ?? null;
    this.edition = data.edition ?? 0;
    this.editionLabel = data.editionLabel ?? '';
    this.status = data.status ?? '';
    this.statusLabel = data.statusLabel ?? '';
    this.champion = data.champion ?? new HistoricalPodiumTeamItem({});
    this.runnerUp = data.runnerUp ?? new HistoricalPodiumTeamItem({});
    this.thirdPlace = data.thirdPlace ?? new HistoricalPodiumTeamItem({});
    this.fourthPlace = data.fourthPlace ?? new HistoricalPodiumTeamItem({});
    this.totalMatches = data.totalMatches ?? 0;
    this.totalGoals = data.totalGoals ?? 0;
    this.avgGoalsPerMatch = data.avgGoalsPerMatch ?? 0;
    this.yellowCards = data.yellowCards ?? 0;
    this.redCards = data.redCards ?? 0;
    this.topScorer = data.topScorer ?? new HistoricalPlayerHighlightItem({});
    this.topAssist = data.topAssist ?? new HistoricalPlayerHighlightItem({});
    this.fairPlay = data.fairPlay ?? new HistoricalFairPlayHighlightItem({});
    this.worstFairPlay = data.worstFairPlay ?? new HistoricalFairPlayHighlightItem({});
  }
}