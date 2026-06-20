import { Body, Controller, Post, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { AbstractController } from 'src/basic/abstract.controller';
import { PlayFinalService } from '../services/play-final.service';
import { PlayTurnRequest } from './requests/play-turn.request';
import { MatchOptionsQueryRequests } from './requests/match-options-query.request';
import { SelectStrategyRequest } from './requests/select-strategy.request';
import { SelectFormationRequest } from './requests/select-formation.request';
import { StartFinalRequest } from './requests/start-final.requests';

@ApiTags('final-match')
@Controller('final-match')
export class PlayFinalController extends AbstractController {

    constructor(
        private readonly playFinalService: PlayFinalService
    ) { super() }

    @Post('start')
    @ApiOperation({ summary: 'Final Match - Start' })
    public async start(@Body() startFinalRequest: StartFinalRequest): Promise<unknown> {
        return this.createOkResponse(await this.playFinalService.startFinal(startFinalRequest))
    }

    @Post('play')
    @ApiOperation({ summary: 'Final Match - Play' })
    public async play(@Body() playTurnRequest: PlayTurnRequest): Promise<unknown> {
        return this.createOkResponse(await this.playFinalService.matchPlay(playTurnRequest))
    }

    @Get('strategies')
    @ApiOperation({ summary: 'Final Match - strategies' })
    @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
    public async strategies(@Query() request: MatchOptionsQueryRequests): Promise<unknown>{
        return this.createOkResponse(await this.playFinalService.strategiesService(request.lang))
    }

    @Get('formations')
    @ApiOperation({ summary: 'Final Match - formations' })
    @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
    public async formations(@Query() request: MatchOptionsQueryRequests): Promise<unknown>{
        return this.createOkResponse(await this.playFinalService.formationsService(request.lang))
    }

    @Post('select-strategy')
    @ApiOperation({ summary: 'Final Match - Select Strategy' })
    public async selectStrategies(@Body() selectStrategyRequest:SelectStrategyRequest): Promise<unknown>{
       return this.createOkResponse(await this.playFinalService.selectStrategy(selectStrategyRequest)) 
    }

    @Post('select-formation')
    @ApiOperation({ summary: 'Final Match - Select Formation'})
    public async selectFormation(@Body() selectFormationRequest:SelectFormationRequest): Promise<unknown>{
        return this.createOkResponse(await this.playFinalService.selectFormation(selectFormationRequest))
    }




}
