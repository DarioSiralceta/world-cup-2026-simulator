import { Injectable } from '@nestjs/common';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

@Injectable()
export class TeamStateService {

  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService
  ) {}

  async getTeamState(lang?: string) {

    const match = await this.worldCupFeatureApiService.getCurrentSquad(lang);

    return match;
  }
}