import { inject, Injectable } from "@angular/core";
import { catchError, combineLatest, finalize, map, Observable, of, switchMap, tap } from "rxjs";
import { BaseApiService } from "src/app/core/services/base-api.service";
import { LiveEventsViewModel } from "../model/live-events-view-model.interface";
import { LiveEventsApiResponse } from "../model/live-events-api.interface";
import { UiVisualsService } from "src/app/core/services/ui-visuals.service";
import { HttpErrorResponse } from "@angular/common/http";

@Injectable({ providedIn: "root" })
export class LiveEventsService extends BaseApiService {
  private readonly uiVisualService = inject(UiVisualsService);

  private hasInitialized = false;

  liveEvents: LiveEventsViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoFinalState: false,
    data: null
  }

  getViewModel(): LiveEventsViewModel {
    return this.liveEvents;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadLiveEvents().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.liveEvents.lang = this.getCurrentLang();

    combineLatest([this.appContextService.currentTeamId$, this.appContextService.lang$])
    .pipe(
      tap(([, lang]) => (this.liveEvents.lang = lang === 'en' ? 'en' : 'es')),
      switchMap(() => this.loadLiveEvents())
    )
    .subscribe();
  }

  private loadLiveEvents(): Observable<void> {
    const lang = this.getCurrentLang();
    this.liveEvents.loading = true;
    this.liveEvents.errorMessage = "";
    return this.get<LiveEventsApiResponse>("/final-match/live-events", {lang}).pipe(
      map((response) => response.data),
      tap((payload) => {
        this.liveEvents.data = payload ?? null;
        this.liveEvents.data.events.forEach(event => {
          event.icon = this.uiVisualService.getLiveEventIcon(event.style, event.type);
        });
        this.liveEvents.data.team.flag = this.uiVisualService.getTeamFlag(this.liveEvents.data.team.id);
        this.liveEvents.data.opponent.flag = this.uiVisualService.getTeamFlag(this.liveEvents.data.opponent.id);
        if(this.liveEvents.data.playerOfMatch) {
          this.liveEvents.data.playerOfMatch.teamFlag = this.uiVisualService.getTeamFlag(this.liveEvents.data.playerOfMatch.teamId);
        }
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        if (this.isFinalMatchNotActiveError(error)) {
          this.liveEvents.data = null;
          this.liveEvents.showNoFinalState = true;
          this.liveEvents.errorMessage = 'No hay una final activa en este momento. Inicie una final para ver los eventos en vivo';
          return of(undefined);
        }
        this.liveEvents.data = null;
        this.liveEvents.errorMessage = 'No se pudo cargar los eventos en vivo. Intente nuevamente.';
        return of(undefined);
      }),
      finalize(() => (this.liveEvents.loading = false)),
    );
  }

  private isFinalMatchNotActiveError(error: HttpErrorResponse): boolean {
    const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
      ?.responseMessage?.messageCode;

    return error.status === 404 && messageCode === 'WC_ACTIVE_FINAL_NOT_FOUND';
  }
}
