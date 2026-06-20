import { Controller, Get, Query, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiProperty } from '@nestjs/swagger';
import { WorldCupHistoryService } from '../services/world-cup-history.service';
import { AbstractController } from 'src/basic/abstract.controller';
import { HistoricalWorldCupItem } from '../services/model/world-cup-history-service.model';
import { WorldCupHistoryQueryRequest } from './request/world-cup-history-query.request';

export class WorldCupHistoryApiResponse {
  @ApiProperty({ type: () => [HistoricalWorldCupItem] })
  worldCups: HistoricalWorldCupItem[];

  @ApiProperty()
  totalWorldCups: number;

  @ApiProperty()
  lang: string;

  @ApiProperty()
  teamId: string;
}

@ApiTags('world-cup')
@Controller('world-cup')
export class WorldCupHistoryController extends AbstractController
{
  
  constructor(private readonly worldCupHistoryService: WorldCupHistoryService) {
    super();
  }
@Get('history')
  @ApiOperation({ summary: 'World Cup - history of mundials' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'World Cup history retrieved successfully.',
    type: WorldCupHistoryApiResponse,
  })
  public async getData(@Query() request: WorldCupHistoryQueryRequest): Promise<unknown> {
    const mundialData = await this.worldCupHistoryService.getWorldCupHistory(request.lang);

    return this.createOkResponse(mundialData);
  }

}
