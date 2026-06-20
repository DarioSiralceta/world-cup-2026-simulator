import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { CurrentWorldCupApiResponse, FinalChatApiResponse, FinalChatFormationCatalogApiItem, FinalChatStrategyCatalogApiItem, SelectFormationApiResponse, SelectStrategyApiResponse } from '../model/final-chat-api.interface';
import { FinalChatViewModel } from '../model/final-chat-view-model.interface';

@Injectable({ providedIn: 'root' })
export class FinalChatService extends BaseApiService {
  private readonly pageState: FinalChatViewModel = {
    lang: 'es',
    loading: false,
    starting: false,
    sending: false,
    errorMessage: '',
    actionErrorMessage: '',
    showNoFinalState: false,
    currentWorldCupStatus: null,
    data: null,
    teamsPreview: null,
    strategyCatalog: [],
    formationCatalog: [],
  };

  getViewModel(): FinalChatViewModel {
    return this.pageState;
  }

  initialize(): void {
    this.pageState.lang = this.getCurrentLang();

    this.loadStrategies().subscribe();
    this.loadFormations().subscribe();

    this.loadCurrentWorldCup().subscribe(() => {
      if (this.pageState.currentWorldCupStatus?.hasActiveFinal) {
        this.loadFinalChatData().subscribe();
      } else {
        this.pageState.data = null;
      }
    });
  }
  startFinal(): void {
    const canStartFinal = this.pageState.currentWorldCupStatus?.canStartFinal;
    const hasActiveFinal = this.pageState.currentWorldCupStatus?.hasActiveFinal;

    if (
      this.pageState.starting ||
      !canStartFinal ||
      hasActiveFinal ||
      this.pageState.data?.isFinished
    ) {
      return;
    }

    this.pageState.starting = true;
    this.pageState.actionErrorMessage = '';
    this.pageState.data = null;

    this.loadFinalChatData().pipe(
      finalize(() => {
        this.pageState.starting = false;
      }),
    ).subscribe();
  }

  private loadFinalChatData(): Observable<void> {

    const body = {
      teamId: this.getCurrentTeamId(),
      lang: this.pageState.lang,
    };

    return this.post<FinalChatApiResponse>('/final-match/start', body).pipe(
      tap((response) => {

        const previousMessages =
          this.pageState.data?.messageItems ?? [];

        const newData =
          this.addVisualDataToMessages(response.data);

        newData.messageItems = previousMessages.length
          ? previousMessages
          : newData.messageItems;

        this.pageState.data = newData;
        this.pageState.showNoFinalState = false;
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        this.pageState.actionErrorMessage = this.getErrorMessage(
          error,
          'No se pudo iniciar la final. Intente nuevamente más tarde.',
        );

        return of(undefined);
      }),
    );
  }

  playTurn(selectedOption: number): void {
    if (this.pageState.sending || !this.pageState.data) {
      return;
    }

    this.pageState.sending = true;
    this.pageState.actionErrorMessage = '';

    const body = {
      selectedOption,
      lang: this.pageState.lang,
    };

    this.post<FinalChatApiResponse>('/final-match/play', body).pipe(
      tap((response) => {
        const previousMessages = this.pageState.data?.messageItems || [];
        const dataWithVisualMessages = this.addVisualDataToMessages(response.data);

        this.pageState.data = dataWithVisualMessages;
        this.pageState.data.messageItems = [
          ...previousMessages,
          ...dataWithVisualMessages.messageItems,
        ];
      }),
      catchError((error: HttpErrorResponse) => {

        const message = this.getErrorMessage(
          error,
          'No se pudo enviar la jugada. Intente nuevamente más tarde.',
        );

        this.pageState.actionErrorMessage = message;


        return of(null);
      }),
      finalize(() => {
        this.pageState.sending = false;
      }),
    ).subscribe();
  }

  private loadCurrentWorldCup(): Observable<void> {
    const lang = this.getCurrentLang();

    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';
    this.pageState.actionErrorMessage = '';
    this.pageState.showNoFinalState = false;

    return this.get<CurrentWorldCupApiResponse>('/world-cup/current', { lang }).pipe(
      tap((response) => {
        this.pageState.currentWorldCupStatus = response.data;
        this.pageState.showNoFinalState =
          !response.data.hasActiveFinal && !response.data.canStartFinal;
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        this.pageState.currentWorldCupStatus = null;
        this.pageState.showNoFinalState = true;
        this.pageState.errorMessage = this.getErrorMessage(
          error,
          'No se pudo cargar la información de la final.',
        );

        return of(undefined);
      }),
      finalize(() => {
        this.pageState.loading = false;
      }),
    );
  }

  private loadStrategies(): Observable<void> {
    return this.get<FinalChatStrategyCatalogApiItem[]>('/final-match/strategies', {
      lang: this.pageState.lang,
    }).pipe(
      tap((response) => {
        this.pageState.strategyCatalog = response.data;
      }),
      map(() => undefined),
      catchError(() => {
        this.pageState.strategyCatalog = [];
        return of(undefined);
      }),
    );
  }

  private loadFormations(): Observable<void> {
    return this.get<FinalChatFormationCatalogApiItem[]>('/final-match/formations', {
      lang: this.pageState.lang,
    }).pipe(
      tap((response) => {
        this.pageState.formationCatalog = response.data;
      }),
      map(() => undefined),
      catchError(() => {
        this.pageState.formationCatalog = [];
        return of(undefined);
      }),
    );
  }

  selectStrategy(strategy: string): void {
    const body = {
      teamId: this.getCurrentTeamId(),
      strategy,
      lang: this.pageState.lang,
    };

    this.post<SelectStrategyApiResponse>('/final-match/select-strategy', body).pipe(
      tap((response) => {
        if (this.pageState.data && response.data) {
          this.pageState.data.teamStrategy = response.data.strategy;
          this.pageState.data.teamFormation = response.data.formation;

          this.pageState.data.messageItems.push({
            type: 'TACTIC_CHANGE',
            text: response.data.message,
            minute: this.pageState.data.minute,
            turn: this.pageState.data.turn,
            teamId: this.pageState.data.teamId,
            teamName: this.pageState.data.teamName,
            playerName: null,
            bubbleRole: 'system',
            icon: '🧠',
          });
        }

        this.pageState.actionErrorMessage = response.data?.message ?? '';
      }),
      catchError((error: HttpErrorResponse) => {
        this.pageState.actionErrorMessage = this.getErrorMessage(
          error,
          'No se pudo cambiar la estrategia.',
        );

        return of(null);
      }),
    ).subscribe();
  }

  selectFormation(formation: string): void {
    const body = {
      teamId: this.getCurrentTeamId(),
      formation,
      lang: this.pageState.lang,
    };

    this.post<SelectFormationApiResponse>('/final-match/select-formation', body).pipe(
      tap((response) => {
        if (this.pageState.data && response.data) {
          this.pageState.data.teamFormation = response.data.formation;

          this.pageState.data.messageItems.push({
            type: 'FORMATION_CHANGE',
            text: response.data.message,
            minute: this.pageState.data.minute,
            turn: this.pageState.data.turn,
            teamId: this.pageState.data.teamId,
            teamName: this.pageState.data.teamName,
            playerName: null,
            bubbleRole: 'system',
            icon: '📋',
          });
        }

        this.pageState.actionErrorMessage = response.data?.message ?? '';
      }),
      catchError((error: HttpErrorResponse) => {
        this.pageState.actionErrorMessage = this.getErrorMessage(
          error,
          'No se pudo cambiar la formación.',
        );

        return of(null);
      }),
    ).subscribe();
  }

  private getErrorMessage(error: HttpErrorResponse, fallback: string): string {
    return error.error?.responseMessage?.message ?? fallback;
  }

  private addVisualDataToMessages(data: FinalChatApiResponse): FinalChatApiResponse {
    return {
      ...data,
      messageItems: data.messageItems.map((message) => ({
        ...message,
        icon: this.getMessageIcon(message.type),
      })),
    };
  }

  private getMessageIcon(type: string): string {
    switch (type) {
      case 'PLAYER_ACTION':
        return '👤';
      case 'RESULT':
        return '⚽';
      case 'FINAL':
        return '🏆';
      case 'RESTART':
        return '🔄';
      case 'INFO':
        return 'ℹ️';
      case 'FOUL':
        return '🚫';
      case 'YELLOW_CARD':
        return '🟨';
      case 'RED_CARD':
        return '🟥';
      case 'SAVE':
        return '🧤';
      case 'INJURY':
        return '🚑';
      case 'SUBSTITUTION':
        return '🔁';
      default:
        return '💬';
    }
  }





}
