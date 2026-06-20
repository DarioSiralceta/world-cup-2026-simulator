import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from 'src/basic/error/error.utils';
import { WorldCupCoreErrorCode } from 'src/basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { LiveEventsModel, EventItemModel, TeamModel } from './model/live-events-service.model';
import { CurrentMatchResponse, EventItem, LiveEventsResponse, PlayerOfMatchResponse } from './model/live-events-service.interface';
import { GameDictionaryApiResponse } from 'src/teams/services/model/squad-service.interface';

const LIVE_EVENTS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_ACTIVE_FINAL_NOT_FOUND,
    message: 'The active final match was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_LIVE_EVENTS_UNAVAILABLE,
    message: 'Live events data is not available right now. Try again in a moment.',
  }
};

const LIVE_EVENTS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_ACTIVE_FINAL_NOT_FOUND,
  message: 'Unable to load live events data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY
};

const STAGE : string = 'FINAL';

@Injectable()
export class LiveEventsService extends AbstractBaseService {

  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getLiveEvents(lang?: string): Promise<LiveEventsModel> {
    try {
      const resolvedLang = this.resolveLang(lang);
      const liveEventsResponse = await this.worldCupFeatureApiService.getLiveEvents(resolvedLang);
      const dictionaryResponse = await this.worldCupFeatureApiService.getGameDictionary(resolvedLang);
      const currentMatchResponse = await this.worldCupFeatureApiService.getCurrentMatch(STAGE);
      const playerOfMatch = this.getPlayerOfMatch(currentMatchResponse);
      const lastZone = this.getLastZone(liveEventsResponse);
      const zoneLabel = this.getZoneLabel(lastZone, dictionaryResponse);
      const strategyTeamLabel = this.getStrategyLabel(liveEventsResponse.team.strategy, dictionaryResponse);
      const strategyOpponentLabel = this.getStrategyLabel(liveEventsResponse.opponent.strategy, dictionaryResponse);
      this.calculateSummaryTotalGoals(liveEventsResponse);

      return new LiveEventsModel({
        teamId: liveEventsResponse.team.id,
        isActive: liveEventsResponse.isActive,
        isFinished: liveEventsResponse.isFinished,
        matchId: liveEventsResponse.matchId,
        lang: resolvedLang,
        minute: liveEventsResponse.minute,
        turn: liveEventsResponse.turn,
        zone: lastZone,
        zoneLabel: zoneLabel,
        score: liveEventsResponse.score,
        team: new TeamModel({
          id: liveEventsResponse.team.id,
          name: liveEventsResponse.team.name,
          flag: '',
          strategy: liveEventsResponse.team.strategy,
          strategyLabel: strategyTeamLabel,
          formation: liveEventsResponse.team.formation,
          coachName: liveEventsResponse.team.coachName,
          coachProfile: liveEventsResponse.team.coachProfile
        }),
        opponent: new TeamModel({
          id: liveEventsResponse.opponent.id,
          name: liveEventsResponse.opponent.name,
          flag: '',
          strategy: liveEventsResponse.opponent.strategy,
          strategyLabel: strategyOpponentLabel,
          formation: liveEventsResponse.opponent.formation,
          coachName: liveEventsResponse.opponent.coachName,
          coachProfile: liveEventsResponse.opponent.coachProfile
        }),
        summary: liveEventsResponse.summary,
        playerOfMatch: playerOfMatch ? playerOfMatch : null,
        events: this.sortEventsByChronologicalOrder(liveEventsResponse.events.map((event: EventItem) => {
          return new EventItemModel({
            statId: event.statId,
            minute: event.minute,
            minuteLabel: `${event.minute}'`,
            turn: event.turn,
            type: event.eventType ?? '',
            style: event.isGoal ? 'goal' : (event.cardType ? event.cardType : 'info'),
            text: event.message,
            teamId: event.teamId || null,
            teamName: event.teamName || null,
            playerName: event.playerName || null,
          });
        }))
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(error,
        LIVE_EVENTS_API_ERROR_STATUS_MAP,
        LIVE_EVENTS_API_ERROR_FALLBACK);
    }
  }

  private calculateSummaryTotalGoals(liveEventsResponse: LiveEventsResponse): void {
    liveEventsResponse.summary.totalGoals = liveEventsResponse.summary.teamGoals + liveEventsResponse.summary.opponentGoals;
  }

  private getLastZone(liveEventsResponse: LiveEventsResponse): string | null {
    const lastEvent = liveEventsResponse.events.length > 0 ? liveEventsResponse.events[liveEventsResponse.events.length - 1] : null;
    return lastEvent ? lastEvent.zone : null;
  }

  private getZoneLabel(lastZone: string, dictionaryResponse: GameDictionaryApiResponse): string | null {
    return lastZone ? dictionaryResponse.zones.find(z => z.code === lastZone)?.label : null;
  }

  private getStrategyLabel(strategy: string, dictionaryResponse: GameDictionaryApiResponse): string | null {
    return dictionaryResponse.strategies.find(s => s.code === strategy)?.label || null;
  }

  private getPlayerOfMatch(currentMatchResponse: CurrentMatchResponse[]): PlayerOfMatchResponse | null {
    if (currentMatchResponse.length > 0 && !currentMatchResponse[0].isPending) {
      return currentMatchResponse[0].playerOfMatch;
    }
  }

  private sortEventsByChronologicalOrder(events: EventItemModel[]): EventItemModel[] {
    return events.sort((a, b) => {
      if (a.minute !== b.minute) {
        return a.minute - b.minute;
      }
      return a.turn - b.turn;
    });
  }
}
