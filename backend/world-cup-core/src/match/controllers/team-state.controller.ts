import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { TeamStateService } from '../services/team-state.service';

@ApiTags('final-match')
@Controller('final-match')
export class TeamStateController extends AbstractController {
 /** Controlador para el estado de los equipos en la final. */
  constructor(private readonly teamStateService: TeamStateService) {
    super();
  }

 /** Obtiene el estado actual de los equipos en la final. */
  @Get('team-state')
  @ApiOperation({ summary: 'Final Match - Team State component' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getTeamState(
    @Query('lang') lang?: string,
  ): Promise<unknown> {
    return this.createOkResponse(
      await this.teamStateService.getTeamState(lang),
    );
  }
}