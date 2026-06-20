import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JourneyService } from '../services/journey.service';
import { AbstractController } from 'src/basic/abstract.controller';

@ApiTags('world-cup')
@Controller('world-cup')
export class JourneyController extends AbstractController {
  constructor(private readonly journeyService: JourneyService) {
    super();
  }

  @Get('journey/:teamId')
  @ApiOperation({ summary: 'World Cup - Team journey' })
  @ApiParam({ name: 'teamId', required: true })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getTeamJourney(
    @Param('teamId') teamId: string,
    @Query('lang') lang?: string,
  ): Promise<unknown> {
    return this.createOkResponse(await this.journeyService.getTeamJourney(teamId, lang));
  }
}