import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  Observable,
  catchError,
  combineLatest,
  finalize,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import {
  JourneyApiResponse,
  JourneyResultStyle,
  JourneyTimelineApiItem,
  TeamJourneyMatchScreenResponse,
  TeamJourneyScreenResponse,
} from '../model/journey-api.interface';
import { JourneyViewModel } from '../model/journey-view-model.interface';

type Lang = 'es' | 'en';

const STAGE_LABELS: Record<Lang, Record<string, string>> = {
  es: {
    GROUP_STAGE: 'Fase de grupos',
    ROUND_OF_32: 'Dieciseisavos de final',
    ROUND_OF_16: 'Octavos de final',
    QUARTER_FINALS: 'Cuartos de final',
    SEMI_FINALS: 'Semifinales',
    THIRD_PLACE: 'Tercer puesto',
    FINAL: 'Final',
    CHAMPION: 'Campeón',
  },
  en: {
    GROUP_STAGE: 'Group stage',
    ROUND_OF_32: 'Round of 32',
    ROUND_OF_16: 'Round of 16',
    QUARTER_FINALS: 'Quarter-finals',
    SEMI_FINALS: 'Semi-finals',
    THIRD_PLACE: 'Third place',
    FINAL: 'Final',
    CHAMPION: 'Champion',
  },
};

const RESULT_LABELS: Record<Lang, Record<string, string>> = {
  es: { WIN: 'Victoria', DRAW: 'Empate', LOSS: 'Derrota', PENDING: 'Pendiente' },
  en: { WIN: 'Win', DRAW: 'Draw', LOSS: 'Loss', PENDING: 'Pending' },
};

const RESOLUTION_LABELS: Record<Lang, Record<string, string>> = {
  es: {
    REGULAR_TIME: 'Tiempo regular',
    EXTRA_TIME: 'Tiempo suplementario',
    PENALTIES: 'Penales',
    PENDING: 'Pendiente',
  },
  en: {
    REGULAR_TIME: 'Regular time',
    EXTRA_TIME: 'Extra time',
    PENALTIES: 'Penalties',
    PENDING: 'Pending',
  },
};

const RESULT_STYLES: readonly JourneyResultStyle[] = ['WIN', 'LOSS', 'DRAW', 'PENDING'];

@Injectable({ providedIn: 'root' })
export class JourneyService extends BaseApiService {
  private readonly uiVisualsService = inject(UiVisualsService);

private readonly pageState: JourneyViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoSimulationState: false,
    selectedTeamLabel: '',
    journey: null,
  };

  private hasInitialized = false;

  getViewModel(): JourneyViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadJourney().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();

    combineLatest([
      this.appContextService.currentTeamId$,
      this.appContextService.lang$,
      this.appContextService.worldCupRefresh$,
    ])
      .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === 'en' ? 'en' : 'es')),
        switchMap(() => this.loadJourney()),
      )
      .subscribe();
  }

  private loadJourney(): Observable<void> {
    const teamId = this.getCurrentTeamId();
    const lang = this.getCurrentLang();

    this.pageState.lang = lang;
    this.pageState.selectedTeamLabel = teamId.toUpperCase();
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<TeamJourneyScreenResponse>(`/world-cup/journey/${teamId}`, { lang }).pipe(
       map((response) => response.data),
      map((data) => this.mapToJourneyApiResponse(data, teamId, lang)),
       tap((journey) => (this.pageState.journey = journey)),
      tap(() => (this.pageState.showNoSimulationState = false)),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        if (this.isJourneyUnavailableError(error)) {
          this.pageState.journey = null;
          this.pageState.showNoSimulationState = true;
          this.pageState.errorMessage = '';
          return of(undefined);
        }

        this.pageState.journey = null;
        this.pageState.showNoSimulationState = false;
        this.pageState.errorMessage = 'No se pudo cargar el camino del equipo.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private isJourneyUnavailableError(error: HttpErrorResponse): boolean {
    const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
      ?.responseMessage?.messageCode;

    return messageCode === 'WC_JOURNEY_UNAVAILABLE';
  }

  private mapToJourneyApiResponse(
    data: TeamJourneyScreenResponse,
    teamId: string,
    lang: Lang,
  ): JourneyApiResponse {
    return {
      worldCupId: data.worldCupId,
      teamId,
      teamName: data.teamName,
      lang,
      worldCupStatus: data.worldCupStatus,
      stageReached: data.stageReached,
      stageReachedLabel: this.resolveStageLabel(data.stageReached, lang),
      isChampion: data.champion,
      isFinalPending: data.isFinalPending,
      eliminatedByTeamId: data.eliminatedByTeamId,
      eliminatedByTeamName: data.eliminatedByTeamName,
      summary: data.stageReachedSummary,
      matchesPlayed: data.matchesPlayed,
      matches: (data.matches ?? []).map((match) => this.mapMatch(match, lang)),
       };
  }

  private mapMatch(match: TeamJourneyMatchScreenResponse, lang: Lang): JourneyTimelineApiItem {
    return {
      stage: match.stage,
      stageLabel: this.resolveStageLabel(match.stage, lang),
      matchCode: match.matchCode,
      opponentTeamId: match.rivalTeamId,
      opponentTeamName: match.rivalTeam,
      opponentFlag: this.uiVisualsService.getTeamFlag(match.rivalTeamId),
      goalsFor: match.goalsFor,
      goalsAgainst: match.goalsAgainst,
      scoreLabel: this.resolveScoreLabel(match.goalsFor, match.goalsAgainst),
      result: match.result,
      resultLabel: RESULT_LABELS[lang][match.result] ?? match.result,
      resultStyle: this.resolveResultStyle(match.result),
      resolution: match.resolution,
      resolutionLabel: RESOLUTION_LABELS[lang][match.resolution] ?? match.resolution,
      isPending: match.isPending,
    };
  }

  private resolveStageLabel(stage: string, lang: Lang): string {
    return STAGE_LABELS[lang][stage] ?? stage;
  }

  private resolveScoreLabel(goalsFor: number | null, goalsAgainst: number | null): string {
    if (goalsFor === null || goalsAgainst === null) {
      return '-';
    }

    return `${goalsFor} - ${goalsAgainst}`;
  }

  private resolveResultStyle(result: string): JourneyResultStyle {
    return RESULT_STYLES.includes(result as JourneyResultStyle)
      ? (result as JourneyResultStyle)
      : 'PENDING';
  }
}