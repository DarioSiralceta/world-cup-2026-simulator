import { HttpStatus, Injectable } from '@nestjs/common';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { AdminService } from 'src/admin/admin.service';
import { HistoricalWorldCupItem, HistoricalPodiumTeamItem, HistoricalPlayerHighlightItem, HistoricalFairPlayHighlightItem } from './model/world-cup-history-service.model';
import { WorldCupAwardApiResponse, WorldCupDataApiResponse, WorldCupStatsApiResponse,WorldCupStatus } from './model/world-cup-history-service.interface';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';

const HISTORYWORLDCUP_UNAVAILABLE_MESSAGE =
  'World Cup history is not available yet. You need to have at least one World Cup first.';

const HISTORYWORLDCUP_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WORLDCUP_HISTORY_UNAVAILABLE, 
    message: HISTORYWORLDCUP_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WORLDCUP_HISTORY_UNAVAILABLE, 
    message: HISTORYWORLDCUP_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

const WORLDCUP_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WORLDCUP_HISTORY_FETCH_FAILED,
  message: 'Unable to load data from the history of World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class WorldCupHistoryService extends AbstractBaseService
{

    constructor(
      private readonly worldCupFeatureApiService: WorldCupFeatureApiService, adminService: AdminService, ) 
    {
      super(adminService);
    }

 public async getWorldCupHistory(lang?: string, teamId?: string): Promise<{ worldCups: HistoricalWorldCupItem[], totalWorldCups: number, lang: string, teamId: string }> {
   
  try
  {
    
    const idWorldCups: string[] = await this.worldCupFeatureApiService.getWorldCupHistory();
    
    const baseDataPromises = idWorldCups.map(id => 
     this.worldCupFeatureApiService.getWorldCupDataById(id)
   );
   
   const allWorldCupData = await Promise.all(baseDataPromises);
   
   const endedWorldCups = allWorldCupData.filter(wc => wc.status === WorldCupStatus.ENDED);
   
   const enrichmentPromises = endedWorldCups.map(async (worldCupEditionData) => {
     const id = worldCupEditionData.worldCupId;
     
     const [worldCupStatsResponse, worldCupAwards] = await Promise.all([
       this.worldCupFeatureApiService.getWorldCupStatsById(id),
       this.worldCupFeatureApiService.getWorldCupAwardsById(id, lang)
     ]);
     
     return this.mapWorldCupEdition(worldCupEditionData, worldCupStatsResponse, worldCupAwards);
   });
   
   const worldCups = await Promise.all(enrichmentPromises);
   
   return {
     worldCups,
     totalWorldCups: worldCups.length,
     lang: lang || 'es',
     teamId: teamId || ''
   };
  }
  catch(error)
  {
   ErrorUtils.mapWorldCupApiError(
      error,
      HISTORYWORLDCUP_API_ERROR_STATUS_MAP, 
      WORLDCUP_API_ERROR_FALLBACK
    );
  }
  
}

public mapWorldCupEdition(
  worldCupData: WorldCupDataApiResponse, 
  worldCupStat: WorldCupStatsApiResponse, 
  worldCupAwards: WorldCupAwardApiResponse[]
): HistoricalWorldCupItem {

  const championModel = new HistoricalPodiumTeamItem({
    teamId: worldCupStat.champion.teamId,
    teamName: worldCupStat.champion.teamName,
    flag: '',
    hasData: true
  });

  const runnerUpModel = new HistoricalPodiumTeamItem({
    teamId: worldCupStat.runnerUp.teamId,
    teamName: worldCupStat.runnerUp.teamName,
    flag: '',
    hasData: true
  });

  const thirdPlaceModel = new HistoricalPodiumTeamItem({
    teamId: worldCupStat.thirdPlace.teamId,
    teamName: worldCupStat.thirdPlace.teamName,
    flag: '',
    hasData: true
  });

  const fourthPlaceModel = new HistoricalPodiumTeamItem({
    teamId: worldCupStat.fourthPlace.teamId,
    teamName: worldCupStat.fourthPlace.teamName,
    flag: '',
    hasData: true
  });

  const firstScorer = worldCupStat.topScorers[0];
  const topScorerModel = new HistoricalPlayerHighlightItem({
    playerName: firstScorer ? firstScorer.playerName : 'N/A',
    teamId: firstScorer ? firstScorer.teamId : '',
    teamName: firstScorer ? firstScorer.teamName : 'N/A',
    teamFlag: '',
    value: firstScorer ? firstScorer.value : 0,
    hasData: !!firstScorer
  });

  const firstAssist = worldCupStat.topAssists[0];
  const topAssistModel = new HistoricalPlayerHighlightItem({
    playerName: firstAssist ? firstAssist.playerName : 'N/A',
    teamId: firstAssist ? firstAssist.teamId : '',
    teamName: firstAssist ? firstAssist.teamName : 'N/A',
    teamFlag: '',
    value: firstAssist ? firstAssist.value : 0,
    hasData: !!firstAssist
  });

  const fairPlayAward = worldCupAwards.find(award => award.code === 'FAIR_PLAY');
  const bestFairPlay = fairPlayAward ? new HistoricalFairPlayHighlightItem({
    teamId: fairPlayAward.teamId,
    teamName: fairPlayAward.teamName,
    teamFlag: '',
    fairPlayPoints: fairPlayAward.fairPlayPoints,
    yellowCards: fairPlayAward.yellowCards,
    redCards: fairPlayAward.redCards,
    hasData: true
  }) : new HistoricalFairPlayHighlightItem({ hasData: false });
  
  const worstFairPlayAward = worldCupAwards.find(award => award.code === 'WORST_FAIR_PLAY');
  
  const worstFairPlay = worstFairPlayAward ? new HistoricalFairPlayHighlightItem({
    teamId: worstFairPlayAward.teamId,
    teamName: worstFairPlayAward.teamName,
    teamFlag: '',
    fairPlayPoints: worstFairPlayAward.fairPlayPoints,
    yellowCards: worstFairPlayAward.yellowCards,
    redCards: worstFairPlayAward.redCards,
    hasData: true
  }) : new HistoricalFairPlayHighlightItem({ hasData: false });

  return new HistoricalWorldCupItem({
    worldCupId: worldCupData.worldCupId,
    worldCupIdShort: `WC${worldCupData.edition}`,
    finalPlayedAt: worldCupData.updatedAt,
    edition: worldCupData.edition,
    editionLabel: `Mundial ${worldCupData.edition}`,
    status: worldCupData.status,
    statusLabel: worldCupData.status === WorldCupStatus.ENDED ? 'Finalizado' : 'En curso',

    champion: championModel,
    runnerUp: runnerUpModel,
    thirdPlace: thirdPlaceModel,
    fourthPlace: fourthPlaceModel,

    totalMatches: worldCupStat.totalMatches,
    totalGoals: worldCupStat.totalGoals,
    avgGoalsPerMatch: worldCupStat.avgGoalsPerMatch,
    yellowCards: worldCupStat.cards.totalYellowCards,
    redCards: worldCupStat.cards.totalRedCards,

    topScorer: topScorerModel,
    topAssist: topAssistModel,

    fairPlay: bestFairPlay,
    worstFairPlay: worstFairPlay
  });
}
    
}