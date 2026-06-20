import { Injectable } from '@angular/core';
import {
  CoachingCoach,
  CoachingApiResponse,
  CoachingTeamStats,
  CoachingFormationCatalogItem,
  CoachingStrategyCatalogItem,
  CoachingStatLabel,
  CoachingChanges
} from '../model/coaching-api.interface';
import { BaseApiService } from '../../../../core/services/base-api.service';

@Injectable({ providedIn: 'root' })
export class CoachingService extends BaseApiService {

  private pageState = {
    loading: false,
    errorMessage: '',
    coach: null as CoachingCoach | null,
    stats: null as CoachingTeamStats | null,
    strategies: [] as CoachingStrategyCatalogItem[],
    formations: [] as CoachingFormationCatalogItem[],
    selectedStrategy: '',
    selectedFormation: '',
    statLabels: [] as CoachingStatLabel[],
    coachingChanges: null as CoachingChanges | null,
  };
  
  getViewModel() {
    return this.pageState;
  }

  selectStrategy(strategy: string) { this.post('/my-team/coaching/strategy',
      {
        strategy
      }
    ).subscribe({
      next: () => {
        this.initialize();
      },
    error: () => {
      this.pageState.errorMessage ='Error al guardar la estrategia';
    }
    });
  }

  initialize() {
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    this.get<CoachingApiResponse>('/my-team/coaching').subscribe({
      next: (response) => {
        this.pageState.coach = response.data.coach;

        this.pageState.stats = {
          attack: response.data.stats.attack ?? 0,
          defense: response.data.stats.defense ?? 0,
          midfield: response.data.stats.midfield ?? 0,
          overall: response.data.stats.overall ?? 0,
          current_strategy: response.data.stats.current_strategy ?? '',
          current_formation: response.data.stats.current_formation ?? ''
        };

        this.pageState.selectedStrategy = response.data.stats.current_strategy ?? '';
        this.pageState.selectedFormation = response.data.stats.current_formation ?? '';

        this.pageState.strategies = response.data.strategies;
        this.pageState.formations = response.data.formations;

        this.pageState.statLabels = response.data.statLabels;
        this.pageState.coachingChanges = response.data.coachingChanges;

        this.pageState.loading = false;
      },
      error: () => {
        this.pageState.errorMessage = 'Error al cargar el entrenador';
        this.pageState.loading = false;
      }
    });
  }

  selectFormation(formation: string) {

    return this.post(
      '/my-team/coaching/formation',
      {
        formation
      }
    ).subscribe({
      next: () => {
        this.initialize();
      },
      error: () => {
        this.pageState.errorMessage = 'Error al guardar la formación';
      }
    });

  }

resetTactics() {

  this.post('/my-team/coaching/reset').subscribe({
    next: () => {
      this.initialize();
    },
    error: () => {
      this.pageState.errorMessage =
        'Error al restaurar la táctica';
    }
  });

}

}