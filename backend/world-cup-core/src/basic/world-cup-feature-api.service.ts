import { Injectable } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { AbstractBaseService } from './abstract-base.service';
import { LanguageEnum } from './model/language.enum';
import { WorldCupApiService } from './world-cup-api.service';
import type { DictionaryStrategyApiItem, GameDictionaryApiResponse, SquadPlayerApiItem } from '../teams/services/model/squad-service.interface';
import type { TeamHistoryApiResponse } from '../teams/services/model/team-history-service.interface';
import type { CoachApiItem, RivalBasicApiItem, TeamDetailApiItem } from '../teams/services/model/rivals-service.interface';
import type {
  CurrentWorldCupApiResponse,
  TeamCatalogApiItem,
  TeamStatsApiResponse,
} from '../world-cup/services/model/simulation-service.interface';
import { TeamJourneyApiResponse } from 'src/world-cup/services/model/journey-service.interface';


import { WorldCupGroupsApiResponse } from 'src/world-cup/services/model/groups-service.interface';
import { CurrentMatchResponse, LiveEventsResponse } from 'src/match/services/model/live-events-service.interface';

import type {
  CoachingCoach,
  CoachProfile,
  CoachProfilesResponse,
  CoachingStrategyCatalogItem,
  CoachingFormationCatalogItem,
  CoachingSelectStrategyResponse,
  CoachingSelectFormationResponse,
  CoachDictionaryApiResponse
} from '../teams/services/model/coaching-service.interface';
import { WorldCupAwardApiResponse, WorldCupDataApiResponse, WorldCupStatsApiResponse } from 'src/world-cup/services/model/world-cup-history-service.interface';
import { MatchResponse } from 'src/match/model/final-match.interface';
import { MatchStrategyResponse } from 'src/match/model/strategy-match.interface';
import { PlayTurnRequest } from 'src/match/controllers/requests/play-turn.request';
import { MatchFormationResponse } from 'src/match/model/formation-match.interface';
import { SelectStrategyRequest } from 'src/match/controllers/requests/select-strategy.request';
import { SelectStrategyResponse } from 'src/match/model/select-strategy.interface';
import { SelectFormationRequest } from 'src/match/controllers/requests/select-formation.request';
import { SelectFormationResponse } from 'src/match/model/select-formation.interface';
import { StartFinalRequest } from 'src/match/controllers/requests/start-final.requests';


@Injectable()
export class WorldCupFeatureApiService extends AbstractBaseService {
  constructor(
    worldCupApiService: WorldCupApiService,
    adminService: AdminService,
  ) {
    super(adminService, worldCupApiService);
  }

  public getCurrentTeamId(): string {
    return super.getCurrentTeamId();
  }

  public getCurrentLang(): LanguageEnum {
    return super.getCurrentLang();
  }

  public async getTeamPlayers(teamId: string, lang?: string): Promise<SquadPlayerApiItem[]> {
    return this.getEndpointData<SquadPlayerApiItem[]>(`/teams/${teamId}/players`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamJourney(teamId: string, lang?: string): Promise<TeamJourneyApiResponse> {
    return this.getEndpointData<TeamJourneyApiResponse>(`/world-cup/current/teams/${teamId}/journey`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getGameDictionary(lang?: string): Promise<GameDictionaryApiResponse> {
    return this.getEndpointData<GameDictionaryApiResponse>('/reference/game-dictionary', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamHistory(teamId: string, lang?: string): Promise<TeamHistoryApiResponse> {
    return this.getEndpointData<TeamHistoryApiResponse>(`/teams/${teamId}/history`, {
      lang: this.resolveLang(lang),
    });
  }

  public async listTeams(teamId?: string, name?: string): Promise<TeamCatalogApiItem[]> {
    return this.getEndpointData<TeamCatalogApiItem[]>('/teams', {
      teamId: teamId?.trim().toLowerCase(),
      name: name?.trim(),
    });
  }

  public async getTeamStats(teamId: string, lang?: string): Promise<TeamStatsApiResponse> {
    return this.getEndpointData<TeamStatsApiResponse>(`/teams/${teamId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentWorldCup(lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.getEndpointData<CurrentWorldCupApiResponse>('/world-cup/current', {
      lang: this.resolveLang(lang),
    });
  }

  public async postStartFinal(startFinalRequest:StartFinalRequest): Promise<MatchResponse> {
 
    return this.postEndpointData<MatchResponse>('/match/start-final', startFinalRequest)

  }



  public async postMatchPlay(playTurnRequest: PlayTurnRequest): Promise<MatchResponse> {
    return this.postEndpointData<MatchResponse>('/match/play',
      playTurnRequest);
  }


  public async simulateWorldCup(teamId: string, lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.postEndpointData<CurrentWorldCupApiResponse>('/world-cup/simulate', {
      teamId,
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentSquad(lang?: string): Promise<unknown> {
  return this.getEndpointData('/match/current/squad', {
    lang: this.resolveLang(lang),
  });
}

  public async getWorldCupGroups(lang?: string): Promise<WorldCupGroupsApiResponse> {
    return this.getEndpointData<WorldCupGroupsApiResponse>('/world-cup/current/groups', {
      lang: this.resolveLang(lang),
    });
  }

  public async getLiveEvents(lang?: string): Promise<LiveEventsResponse> {
    return this.getEndpointData<LiveEventsResponse>('/match/current/stats', {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentMatch(stage?: string): Promise<CurrentMatchResponse[]> {
    return this.getEndpointData<CurrentMatchResponse[]>('/world-cup/current/matches', {
      stage
    });
  }

  public async getTeamCoaches(teamId: string): Promise<CoachingCoach[]> {
    return this.getEndpointData<CoachingCoach[]>('/teams/coaches', {
      teamId: teamId,
    });
  }


  public async getCoachProfiles(lang?: string): Promise<CoachProfilesResponse> {
    return this.getEndpointData<CoachProfilesResponse>('/reference/coach-profiles',
      {
        lang: this.resolveLang(lang)
      }
    );
  }

  public async getTeamRivals(teamId: string): Promise<RivalBasicApiItem[]> {
    return this.getEndpointData<RivalBasicApiItem[]>(`/teams/${teamId}/rivals`);
  }

  public async getTeamDetail(teamId: string): Promise<TeamDetailApiItem> {
    const results = await this.getEndpointData<TeamDetailApiItem[]>('/teams', {
      teamId: teamId.trim().toLowerCase(),
    });
    return Array.isArray(results) ? results[0] : results;
  }

  public async getRivalCoaches(teamId: string, lang?: string): Promise<CoachApiItem[]> {
    return this.getEndpointData<CoachApiItem[]>('/teams/coaches', {
      teamId: teamId.trim().toLowerCase(),
      lang: this.resolveLang(lang),
    });
  }
  public async getWorldCupHistory(): Promise<string[]> {
    return this.getEndpointData<string[]>('/world-cup/history');
  }

  public async getWorldCupDataById(worldCupId: string): Promise<WorldCupDataApiResponse> {
    return this.getEndpointData<WorldCupDataApiResponse>(`/world-cup/${worldCupId}`);
  }

  public async getWorldCupStatsById(worldCupId: string): Promise<WorldCupStatsApiResponse> {
    return this.getEndpointData<WorldCupStatsApiResponse>(`/world-cup/${worldCupId}/stats`);
  }

  public async getWorldCupAwardsById(worldCupId: string, lang?: string): Promise<WorldCupAwardApiResponse[]> {
    const language = this.resolveLang(lang);
    return this.getEndpointData<WorldCupAwardApiResponse[]>(`/world-cup/${worldCupId}/awards?lang=${language}`);
  }
  public async getStrategyWorldCup(lang?: string): Promise<MatchStrategyResponse[]> {
    return this.getEndpointData<MatchStrategyResponse[]>('/match/strategies', { lang: this.resolveLang(lang) })
  };
  public async getFormationWorldCup(lang?: string): Promise<MatchFormationResponse[]> {
    return this.getEndpointData<MatchFormationResponse[]>('/match/formations', { lang: this.resolveLang(lang) })
  };

  public async postSelectStrategyWorldcup(selectStrategyRequest: SelectStrategyRequest): Promise<SelectStrategyResponse> {
    return this.postEndpointData<SelectStrategyResponse>('/match/select-strategy',
      selectStrategyRequest);
  }

  public async postSelectFormationWorldCup(selectFormationRequest: SelectFormationRequest): Promise<SelectFormationResponse> {
    return this.postEndpointData<SelectFormationResponse>('/match/select-formation',
      selectFormationRequest);
  }

  public async getStrategies(lang?: string): Promise<CoachingStrategyCatalogItem[]> {
    return this.getEndpointData<CoachingStrategyCatalogItem[]>('/match/strategies',
      {
        lang: this.resolveLang(lang)
      }
    );
  }


  public async getFormations(lang?: string): Promise<CoachingFormationCatalogItem[]> {
    return this.getEndpointData<CoachingFormationCatalogItem[]>('/match/formations',
      {
        lang: this.resolveLang(lang)
      }
    );
  }

  public async selectStrategy(teamId: string,strategy: string):Promise<CoachingSelectStrategyResponse> {
      return await this.postEndpointData('/match/select-strategy',
        {
          teamId,
          strategy
        }
      );
  }

  public async selectFormation(teamId: string,formation: string): Promise<CoachingSelectFormationResponse> {
    return this.postEndpointData<CoachingSelectFormationResponse>('/match/select-formation',
      {
        teamId,
        formation
      }
    );
  }

  public async getCoachDictionary(lang?: string): Promise<CoachDictionaryApiResponse> {
    return this.getEndpointData<CoachDictionaryApiResponse>('/reference/game-dictionary',
      {
        lang: this.resolveLang(lang),
      }
    );
  }

  public async resetTeamTactics(teamId: string) {
    return this.postEndpointData('/match/reset-team-tactics',
      {
        teamId
      }
    );
  }

}


