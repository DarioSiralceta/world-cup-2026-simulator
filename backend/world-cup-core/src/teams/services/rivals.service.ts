import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { CoachApiItem, RivalBasicApiItem, TeamDetailApiItem } from './model/rivals-service.interface';
import { RivalCardModel, RivalsModel } from './model/rivals-service.model';

const RIVALS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
    message: 'Historical rivals data for the selected team was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
    message: 'Historical rivals data is not available right now.',
  },
};

const RIVALS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
  message: 'Unable to load historical rivals from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class RivalsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getRivals(lang?: string): Promise<RivalsModel> {
    try {
      const teamId = this.getCurrentTeamId();
      const rivals = await this.worldCupFeatureApiService.getTeamRivals(teamId);
      const rivalCards = await this.enrichRivals(rivals, lang);

      return new RivalsModel({
        teamId,
        totalRivals: rivalCards.length,
        rivals: rivalCards,
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(error, RIVALS_API_ERROR_STATUS_MAP, RIVALS_API_ERROR_FALLBACK);
    }
  }

  private async enrichRivals(rivals: RivalBasicApiItem[], lang?: string): Promise<RivalCardModel[]> {
    const enrichedRivals = await Promise.all(
      rivals.map((rival) => this.enrichRival(rival, lang)),
    );
    return enrichedRivals.filter((rival): rival is RivalCardModel => rival !== null);
  }

  private async enrichRival(rival: RivalBasicApiItem, lang?: string): Promise<RivalCardModel | null> {
    try {
      const [teamDetail, coaches] = await Promise.all([
        this.worldCupFeatureApiService.getTeamDetail(rival.id),
        this.worldCupFeatureApiService.getRivalCoaches(rival.id, lang),
      ]);

      const coach = Array.isArray(coaches) ? coaches[0] : null;

      return new RivalCardModel({
        id: rival.id,
        name: rival.name ?? teamDetail?.name ?? '',
        flag: this.getFlagEmoji(rival.id),
        confederation: teamDetail?.group ?? teamDetail?.footballAssociation ?? '',
        overallRating: teamDetail?.rating ?? 0,
        strategy: teamDetail?.strategy ?? '',
        formation: teamDetail?.formation ?? '',
        coachName: coach?.name ?? teamDetail?.coach ?? '',
        captainName: teamDetail?.captain ?? '',
      });
    } catch {
      return null;
    }
  }

  private getFlagEmoji(teamId: string): string {
    const flagMap: Record<string, string> = {
      arg: '🇦🇷', bra: '🇧🇷', col: '🇨🇴', ecu: '🇪🇨', par: '🇵🇾', uru: '🇺🇾',
      ger: '🇩🇪', fra: '🇫🇷', esp: '🇪🇸', ned: '🇳🇱', eng: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', por: '🇵🇹',
      ita: '🇮🇹', bel: '🇧🇪', cro: '🇭🇷', den: '🇩🇰', sui: '🇨🇭', aut: '🇦🇹',
      mex: '🇲🇽', usa: '🇺🇸', can: '🇨🇦', pan: '🇵🇦', cos: '🇨🇷', jam: '🇯🇲',
      sen: '🇸🇳', mar: '🇲🇦', nga: '🇳🇬', civ: '🇨🇮', gha: '🇬🇭', cmr: '🇨🇲',
      jpn: '🇯🇵', kor: '🇰🇷', aus: '🇦🇺', ira: '🇮🇷', sau: '🇸🇦', qat: '🇶🇦',
      tun: '🇹🇳', drc: '🇨🇩', swe: '🇸🇪', nor: '🇳🇴', sco: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', pol: '🇵🇱',
      alg: '🇩🇿', uzb: '🇺🇿', cze: '🇨🇿', ecu2: '🇪🇨',
    };
    return flagMap[teamId.toLowerCase()] ?? '🏳️';
  }
}
