import { CurrentWorldCupApiResponse, FinalChatApiResponse, FinalChatFormationCatalogApiItem,
  FinalChatStrategyCatalogApiItem, } from './final-chat-api.interface';

export interface FinalChatViewModel {
  lang: string;
  loading: boolean;
  starting: boolean;
  sending: boolean;
  errorMessage: string;
  actionErrorMessage: string;
  showNoFinalState: boolean;

  currentWorldCupStatus: CurrentWorldCupApiResponse | null;

  data: FinalChatApiResponse | null;
  teamsPreview: unknown | null;

  strategyCatalog: FinalChatStrategyCatalogApiItem[];
  formationCatalog: FinalChatFormationCatalogApiItem[];
}