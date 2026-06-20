import { HttpStatus, Injectable } from '@nestjs/common';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import {
    ApiErrorMappingRule,
    ApiErrorStatusMap,
    ErrorUtils,
} from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from 'src/basic/model/world-cup-core-error-code.enum';

const COACHING_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_COACHING_UNAVAILABLE,
  message: 'Unable to load coaching data.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const COACHING_STRATEGY_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_COACHING_STRATEGY_UPDATE_FAILED,
  message: 'Unable to update coaching strategy.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const COACHING_FORMATION_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_COACHING_FORMATION_UPDATE_FAILED,
  message: 'Unable to update coaching formation.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const COACHING_RESET_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_COACHING_RESET_FAILED,
  message: 'Unable to restore default tactics.',
  statusCode: HttpStatus.BAD_GATEWAY,
};


@Injectable()
export class CoachingService {
  constructor(private readonly featureApi: WorldCupFeatureApiService) {}

  async getOverview(lang?: string) {
  try {
    const teamId = this.featureApi.getCurrentTeamId();


    const coaches = await this.featureApi.getTeamCoaches(teamId);
    const coach = coaches[0];


    const profilesResponse = await this.featureApi.getCoachProfiles(lang);
    const profiles = profilesResponse.coachProfiles;

    let selectedProfile = null;

    for (const profile of profiles) {
      if (profile.code === coach.profile) {
        selectedProfile = profile;
        break;
      }
    }


    const stats = await this.featureApi.getTeamStats(teamId, lang);


    const strategies = await this.featureApi.getStrategies(lang);
    const formations = await this.featureApi.getFormations(lang);


    const dictionary = await this.featureApi.getCoachDictionary(lang);

    const strategyLabelsMap = new Map(dictionary.strategies.map(item => [
        item.code,
        item.label
      ])
    );

    const strategiesWithLabels = strategies.map(strategy => ({
      ...strategy,
      label:
        strategyLabelsMap.get(strategy.strategy)
        ?? strategy.strategy
    }));

    const statLabels = dictionary.stats;

    const selectedStrategy = strategies.find(
      strategy =>
        strategy.strategy === stats.current_strategy
    );

    const attackImpact = selectedStrategy?.strategyLineImpact?.attack ?? 0;

    const defenseImpact = selectedStrategy?.strategyLineImpact?.defense ?? 0;

    const midfieldImpact = selectedStrategy?.strategyLineImpact?.midfield ?? 0;

    const isCompatible = selectedStrategy?.compatibleFormations.includes(
      stats.current_formation
    ) ?? false;

    const compatibilityPenalty = isCompatible ? 0 : 10;

    const finalAttack = Math.max(0, Math.min(100,stats.attack + attackImpact -compatibilityPenalty) );
    const finalDefense = Math.max(0, Math.min(100,stats.defense + defenseImpact -compatibilityPenalty) );
    const finalMidfield = Math.max(0, Math.min(100,stats.midfield + midfieldImpact -compatibilityPenalty) );


    return {
      coach: {
        name: coach.name,
        age: coach.age,
        nationality: coach.nationality,
        profile: coach.profile,
        riskAppetite: coach.riskAppetite,
        gameManagement: coach.gameManagement,
        adaptability: coach.adaptability,
        pressingBias: coach.pressingBias,
        possessionBias: coach.possessionBias,
        defenseBias: coach.defenseBias,

        profileDescription: selectedProfile?.description,
        profileLabel: selectedProfile?.label
      },

      stats: {
        attack: stats.attack,
        defense: stats.defense,
        midfield: stats.midfield,
        overall: stats.overall,
        current_strategy: stats.current_strategy,
        current_formation: stats.current_formation
      },
      strategies: strategiesWithLabels,
      formations,
      statLabels,
      coachingChanges: {
        attackImpact,
        defenseImpact,
        midfieldImpact,

        finalAttack,
        finalDefense,
        finalMidfield,

        compatibilityPenalty,
        isCompatible
      }
        };
        
      } catch (error) {
        ErrorUtils.mapWorldCupApiError(
          error,
          {},
          COACHING_API_ERROR_FALLBACK,
        );
      }
}

    async selectStrategy(strategy: string) {
        try {
          const teamId = this.featureApi.getCurrentTeamId();

          return this.featureApi.selectStrategy(
            teamId,
            strategy
          );
      } catch (error) {
          ErrorUtils.mapWorldCupApiError(
            error,
            {},
            COACHING_STRATEGY_API_ERROR_FALLBACK,
          );
        }
      }

    async selectFormation(formation: string) {
      try {
        const teamId = this.featureApi.getCurrentTeamId();

        return this.featureApi.selectFormation(
          teamId,
          formation
        );
      } catch (error) {
          ErrorUtils.mapWorldCupApiError(
            error,
            {},
            COACHING_FORMATION_API_ERROR_FALLBACK,
          );
        }
      }

    async resetTactics() {
      try {
        const teamId = this.featureApi.getCurrentTeamId();

        return this.featureApi.resetTeamTactics(
          teamId
        );
      } catch (error) {
        ErrorUtils.mapWorldCupApiError(
          error,
          {},
          COACHING_RESET_API_ERROR_FALLBACK,
        );
      }
    }

  }