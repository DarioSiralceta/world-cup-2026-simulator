import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from 'src/basic/abstract.controller';
import { LiveEventsService } from '../services/live-events.service';
import { LiveEventsQueryRequest } from './request/live-events-query.request';

@ApiTags('final-match')
@Controller('final-match')
export class LiveEventsController extends AbstractController {
  constructor(private readonly liveEventsService: LiveEventsService) {
    super();
  }

  @Get('live-events')
  @ApiOperation({ summary: 'Live Events - Returns the current final match events' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getLiveEvents(@Query() request: LiveEventsQueryRequest): Promise<unknown> {
    return this.createOkResponse(await this.liveEventsService.getLiveEvents(request.lang));
  }
}
