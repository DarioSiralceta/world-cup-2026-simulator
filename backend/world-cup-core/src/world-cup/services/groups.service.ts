import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import {
  WorldCupGroupsApiResponse,
  CurrentWorldCupApiResponse,
  GroupTeamRowItem,
  GroupTableItem,
  GroupsScreenResponse,
  QualificationBadge,
} from './model/groups-service.interface';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from 'src/basic/error/error.utils';
import { WorldCupCoreErrorCode } from 'src/basic/model/world-cup-core-error-code.enum';
import { normalizeTeamId } from 'src/basic/helpers/normalize.helper';

const WWCGROUPS_UNAVAILABLE_MESSAGE =
  'World Cup Groups Stage is not available yet. Run simulation first.';

const GROUPS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_GROUPS_UNAVAILABLE,
    message: WWCGROUPS_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_GROUPS_UNAVAILABLE,
    message: WWCGROUPS_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

const GROUPS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_GROUPS_FETCH_FAILED,
  message: 'Unable to load groups data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class GroupsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getCurrentGroupsStage(lang?: string): Promise<GroupsScreenResponse> {
    const resolvedLang = this.resolveLang(lang);

    try {
      const currentWCSimulation: CurrentWorldCupApiResponse = await this.worldCupFeatureApiService.getCurrentWorldCup(resolvedLang);

      if (!currentWCSimulation) {
        throw this.groupsStageUnavailableException();
      }

      const groupsFromApi: WorldCupGroupsApiResponse = await this.worldCupFeatureApiService.getWorldCupGroups(resolvedLang);

      return this.buildGroupTableScreen(groupsFromApi, currentWCSimulation);
      
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      ErrorUtils.mapWorldCupApiError(
        error,
        GROUPS_API_ERROR_STATUS_MAP,
        GROUPS_API_ERROR_FALLBACK,
      );
    }
  }

  private groupsStageUnavailableException(): HttpException {
    return new HttpException(
      {
        messageCode: WorldCupCoreErrorCode.WC_GROUPS_UNAVAILABLE,
        message: WWCGROUPS_UNAVAILABLE_MESSAGE,
      },
      HttpStatus.CONFLICT,
    );
  }

  private buildGroupTableScreen(
    groupsFromApi: WorldCupGroupsApiResponse, 
    currentSimulation: CurrentWorldCupApiResponse,
  ): GroupsScreenResponse {

    const selectedTeamId = this.getCurrentTeamId();
    const normalizedSelectedTeamId: string = normalizeTeamId(selectedTeamId);

    const worldCupId: string | null = currentSimulation.worldCupId ?? null;
    const worldCupStatus: string | null = currentSimulation.status ?? null;

    const selectedGroup: string | null = normalizedSelectedTeamId
      ? this.findSelectedTeamGroup(normalizedSelectedTeamId, groupsFromApi)
      : null;

    const groups: GroupTableItem[] = this.transformGroupsApiResponseToGroupTableItems(
      groupsFromApi,
      normalizedSelectedTeamId,
    );

    return {
      teamId: selectedTeamId,
      worldCupId,
      worldCupStatus,
      selectedGroup,
      groups,
    };
  }

  // Finds the group of the assigned team, and returns null only if that team is not found in any group.
  private findSelectedTeamGroup(
    selectedTeamId: string,
    groupsFromApi: WorldCupGroupsApiResponse,
  ): string | null {
    if (!selectedTeamId) {
      return null;
    }

    const foundGroup = groupsFromApi.find((groupItem) =>
      groupItem.teams.some(
        (team) => team.teamId?.trim().toLowerCase() === selectedTeamId,
      ),
    );

    return foundGroup?.group ?? null;
  }

  private transformGroupsApiResponseToGroupTableItems(
    groupsFromApi: WorldCupGroupsApiResponse,
    selectedTeamId: string,
  ): GroupTableItem[] {

    return groupsFromApi.map((groupItem) => {
      const teams: GroupTeamRowItem[] = groupItem.teams.map((team) => {
        const goalDifferenceLabel =
          team.goalDifference >= 0 ? `+${team.goalDifference}` : `${team.goalDifference}`;

        const qualificationBadge: QualificationBadge = team.isBestThird
          ? 'BEST_THIRD'
          : team.isQualified
            ? 'QUALIFIED'
            : 'NONE';

        const isSelectedTeam = Boolean(
          selectedTeamId && team.teamId?.trim().toLowerCase() === selectedTeamId,
        );

        return {
          teamId: team.teamId,
          teamName: team.teamName,
          teamFlag: '',
          confederation: team.confederation,
          played: team.played,
          wins: team.wins,
          draws: team.draws,
          losses: team.losses,
          goalsFor: team.goalsFor,
          goalsAgainst: team.goalsAgainst,
          goalDifference: team.goalDifference,
          goalDifferenceLabel,
          points: team.points,
          position: team.position,
          isQualified: team.isQualified,
          isBestThird: team.isBestThird,
          isSelectedTeam,
          qualificationBadge,
        };
      });

      const sumPlayed = teams.reduce((total, team) => total + Number(team.played ?? 0), 0);
      const matchesPlayed = Math.floor(sumPlayed / 2);
      const hasBestThird = teams.some((team) => team.isBestThird);

      return {
        group: groupItem.group,
        matchesPlayed,
        hasBestThird,
        teams,
      };
    });
  }
}
