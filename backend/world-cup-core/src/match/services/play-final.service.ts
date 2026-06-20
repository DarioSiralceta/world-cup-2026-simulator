import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { MatchResponse } from '../model/final-match.interface';
import { MatchStrategyResponse } from '../model/strategy-match.interface';
import { PlayTurnRequest } from '../controllers/requests/play-turn.request';
import { MatchFormationResponse } from '../model/formation-match.interface';
import { SelectStrategyRequest } from '../controllers/requests/select-strategy.request';
import { SelectStrategyResponse } from '../model/select-strategy.interface';
import { SelectFormationRequest } from '../controllers/requests/select-formation.request';
import { SelectFormationResponse } from '../model/select-formation.interface';
import { StartFinalRequest } from '../controllers/requests/start-final.requests';
import { HttpStatus } from '@nestjs/common';
import {
    ApiErrorMappingRule,
    ApiErrorStatusMap,
    ErrorUtils,
} from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from 'src/basic/model/world-cup-core-error-code.enum';

const START_FINAL_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
    [HttpStatus.BAD_REQUEST]: {
        messageCode: WorldCupCoreErrorCode.WC_FINAL_START_FAILED,
        message: 'Unable to start the final match.',
    },
};

const START_FINAL_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_START_FAILED,
    message: 'Unable to start the final match from World Cup API.',
    statusCode: HttpStatus.BAD_GATEWAY,
};

const PLAY_FINAL_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
    [HttpStatus.BAD_REQUEST]: {
        messageCode: WorldCupCoreErrorCode.WC_FINAL_PLAY_FAILED,
        message: 'Unable to play the final match turn.',
    },
};

const PLAY_FINAL_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_PLAY_FAILED,
    message: 'Unable to play the final match turn from World Cup API.',
    statusCode: HttpStatus.BAD_GATEWAY,
};

const SELECT_STRATEGY_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
    [HttpStatus.BAD_REQUEST]: {
        messageCode: WorldCupCoreErrorCode.WC_FINAL_STRATEGY_UPDATE_FAILED,
        message: 'Unable to update the final match strategy.',
    },
};

const SELECT_STRATEGY_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_STRATEGY_UPDATE_FAILED,
    message: 'Unable to update the final match strategy from World Cup API.',
    statusCode: HttpStatus.BAD_GATEWAY,
};

const SELECT_FORMATION_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
    [HttpStatus.BAD_REQUEST]: {
        messageCode: WorldCupCoreErrorCode.WC_FINAL_FORMATION_UPDATE_FAILED,
        message: 'Unable to update the final match formation.',
    },
};

const SELECT_FORMATION_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_FORMATION_UPDATE_FAILED,
    message: 'Unable to update the final match formation from World Cup API.',
    statusCode: HttpStatus.BAD_GATEWAY,
};

const STRATEGIES_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_STRATEGIES_UNAVAILABLE,
    message: 'Unable to load available strategies.',
    statusCode: HttpStatus.BAD_GATEWAY,
};

const FORMATIONS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_FORMATIONS_UNAVAILABLE,
    message: 'Unable to load available formations.',
    statusCode: HttpStatus.BAD_GATEWAY,
};



@Injectable()
export class PlayFinalService extends AbstractBaseService {
    constructor(
        private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
        adminService: AdminService,
    ) { super(adminService); }


    async startFinal(startFinalRequest: StartFinalRequest): Promise<MatchResponse> {
        try {
            return await this.worldCupFeatureApiService.postStartFinal(startFinalRequest);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                START_FINAL_API_ERROR_STATUS_MAP,
                START_FINAL_API_ERROR_FALLBACK,
            );
        }
    }

    async matchPlay(playTurnRequest: PlayTurnRequest): Promise<MatchResponse> {
        try {
            return await this.worldCupFeatureApiService.postMatchPlay(playTurnRequest);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                PLAY_FINAL_API_ERROR_STATUS_MAP,
                PLAY_FINAL_API_ERROR_FALLBACK,
            );
        }
    }

    async strategiesService(lang?: string): Promise<MatchStrategyResponse[]> {
        try {
            return await this.worldCupFeatureApiService.getStrategyWorldCup(lang);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                {},
                STRATEGIES_API_ERROR_FALLBACK,
            );
        }
    }


    async formationsService(lang?: string): Promise<MatchFormationResponse[]> {
        try {
            return await this.worldCupFeatureApiService.getFormationWorldCup(lang);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                {},
                FORMATIONS_API_ERROR_FALLBACK,
            );
        }
    }

    async selectStrategy(
        selectStrategyRequest: SelectStrategyRequest,
    ): Promise<SelectStrategyResponse> {
        try {
            return await this.worldCupFeatureApiService.postSelectStrategyWorldcup(selectStrategyRequest);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                SELECT_STRATEGY_API_ERROR_STATUS_MAP,
                SELECT_STRATEGY_API_ERROR_FALLBACK,
            );
        }
    }

    async selectFormation(
        selectFormationRequest: SelectFormationRequest,
    ): Promise<SelectFormationResponse> {
        try {
            return await this.worldCupFeatureApiService.postSelectFormationWorldCup(selectFormationRequest);
        } catch (error) {
            ErrorUtils.mapWorldCupApiError(
                error,
                SELECT_FORMATION_API_ERROR_STATUS_MAP,
                SELECT_FORMATION_API_ERROR_FALLBACK,
            );
        }
    }

}
