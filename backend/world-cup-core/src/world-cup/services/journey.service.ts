import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from 'src/basic/error/error.utils';
import { WorldCupCoreErrorCode } from 'src/basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { TeamJourneyApiResponse, TeamJourneyScreenResponse } from './model/journey-service.interface';


const TEAM_JOURNEY_UNAVAILABLE_MESSAGE =
  'Simula el mundial primero para poder ver el camino del equipo';

  const JOURNEY_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_JOURNEY_UNAVAILABLE,
    message: TEAM_JOURNEY_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_JOURNEY_UNAVAILABLE,
    message: TEAM_JOURNEY_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

const JOURNEY_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_JOURNEY_FETCH_FAILED,
  message: 'Unable to load team journey data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class JourneyService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
}

public async getTeamJourney(teamId: string, lang?: string): Promise<TeamJourneyScreenResponse> {
  const resolvedLang = this.resolveLang(lang);
try {
  const retrievedJourney = await this.worldCupFeatureApiService.getTeamJourney(teamId, resolvedLang);

  return this.buildScreenResponse(retrievedJourney);

}  catch (error) {
   if (error instanceof HttpException) {
    throw error;
   }
   ErrorUtils.mapWorldCupApiError(
    error,
    JOURNEY_API_ERROR_STATUS_MAP,
    JOURNEY_API_ERROR_FALLBACK,
   );
 }
}   

private buildScreenResponse(apiResponse: TeamJourneyApiResponse): TeamJourneyScreenResponse {
    return {
      worldCupId: apiResponse.worldCupId,
      teamName: apiResponse.teamName,
      worldCupStatus: apiResponse.worldCupStatus,
      stageReached: apiResponse.stageReached,
      stageReachedSummary: apiResponse.summary,
      matchesPlayed: apiResponse.matches.length,
      champion: Boolean(apiResponse.isChampion),
      isFinalPending: Boolean(apiResponse.isFinalPending),
      eliminatedByTeamId: apiResponse.eliminatedByTeamId,
      eliminatedByTeamName: apiResponse.eliminatedByTeamName,
      matches: apiResponse.matches.map(match => ({
        stage: match.stage,
        matchCode: match.matchCode,
        goalsFor: match.goalsFor,
        goalsAgainst: match.goalsAgainst,
        isPending: match.isPending,
        rivalTeam: match.opponentTeamName,
        rivalTeamId: match.opponentTeamId,
        resolution: match.resolution,
        result: match.result,
      })),
    };
  }
}