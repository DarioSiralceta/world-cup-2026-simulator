import { Controller, Get, Query } from '@nestjs/common';
import { ApiConflictResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { GroupsService } from '../services/groups.service';
import { CurrentWorldCupQueryRequest } from './request/current-world-cup-query.request';
import { LanguageEnum } from 'src/basic/model/language.enum';

@ApiTags('world-cup')
@Controller('world-cup')
export class GroupsController extends AbstractController {
  constructor(private readonly groupsService: GroupsService) {
    super();
  }

  @Get('current/groups')
  @ApiOperation({ summary: 'World Cup - current world-cup group tables' })
  @ApiQuery({ name: 'lang', required: false, enum: LanguageEnum })
  @ApiOkResponse({
    description: 'Current world-cup groups stage data',
  })
  @ApiConflictResponse({
    description: 'World Cup Groups Stage is not available yet',
  })
  @ApiNotFoundResponse({
    description: 'World Cup Groups Stage was not found',
  })
  public async getGroupsStage(@Query() request: CurrentWorldCupQueryRequest): Promise<unknown> {
    return this.createOkResponse(await this.groupsService.getCurrentGroupsStage(request.lang));
  }
}
