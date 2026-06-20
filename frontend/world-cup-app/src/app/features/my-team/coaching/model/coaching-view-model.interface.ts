import {
  CoachingCoach,
  CoachingFormationCatalogItem,
  CoachingStrategyCatalogItem,
  CoachingTeamStats,
  CoachingStatLabel,
  CoachingChanges,
} from './coaching-api.interface';

export interface CoachingViewModel {
  lang: 'es' | 'en';
  loading: boolean;
  errorMessage: string;
  coach: CoachingCoach | null;
  stats: CoachingTeamStats | null;
  strategies: CoachingStrategyCatalogItem[];
  formations: CoachingFormationCatalogItem[];
  selectedStrategy: string;
  selectedFormation: string;
  statLabels: CoachingStatLabel[];
  coachingChanges: CoachingChanges | null;
}
