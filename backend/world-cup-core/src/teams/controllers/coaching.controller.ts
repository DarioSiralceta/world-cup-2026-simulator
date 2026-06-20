import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CoachingService } from '../services/coaching.service';
import { SelectStrategyRequest } from './request/select-strategy.request';
import { SelectFormationRequest } from './request/select-formation.request';
import { AbstractController } from '../../basic/abstract.controller';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CoachingQueryRequest } from './request/coaching-query.request';

@ApiTags('my-team')
@Controller('my-team')
export class CoachingController extends AbstractController{
  constructor(private readonly coachingService: CoachingService) {super();}

@Get('coaching')
@ApiOperation({ summary: 'My Team - Coaching component' })
@ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
async getOverview(
  @Query() request: CoachingQueryRequest
) {
  return this.createOkResponse(
    await this.coachingService.getOverview(
      request.lang
    )
  );
}

@Post('coaching/strategy')
@ApiOperation({summary: 'My Team - Select Strategy'})
async selectStrategy(@Body() request: SelectStrategyRequest)
{
  return this.createOkResponse(
    await this.coachingService.selectStrategy(
      request.strategy
    )
  );
}

@Post('coaching/formation')
@ApiOperation({summary: 'My Team - Select Formation'})
async selectFormation(@Body() request: SelectFormationRequest) 
  {
    return this.createOkResponse(
      await this.coachingService.selectFormation(
        request.formation
      )
    );
  }

@Post('coaching/reset')
@ApiOperation({summary: 'My Team - Reset Tactics'})
async resetTactics() {
  return this.createOkResponse(
    await this.coachingService.resetTactics()
  );
}
}
