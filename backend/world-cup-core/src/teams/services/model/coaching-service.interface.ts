export interface CoachingCoach {
  coachId: string;
  teamId: string;
  teamName: string;
  name: string;
  age: number;
  nationality: string;
  profile: string;

  profileLabel?: string;
  profileDescription?: string;
  profileExample?: string;

  riskAppetite: number;
  gameManagement: number;
  adaptability: number;
  pressingBias: number;
  possessionBias: number;
  defenseBias: number;

  maxStrategyChanges: number;
}

export interface CoachProfile {
  code: string;
  label: string;
  description: string;
  example: string;
}

export interface CoachProfilesResponse {
  lang: string;
  coachProfiles: CoachProfile[];
}

export interface CoachingStrategyLineImpact {
  attack: number;
  defense: number;
  midfield: number;
}

export interface CoachingStrategyCatalogItem {
  strategy: string;
  label: string;
  description: string;
  compatibleFormations: string[];
  strategyLineImpact: CoachingStrategyLineImpact;
}

export interface CoachingFormationCatalogItem {
  formation: string;
  description: string;
  compatibleStrategies: string[];
}

export interface CoachingSelectStrategyResponse {
  teamId: string;
  strategy: string;
  formation: string;
  formationAutoAdjusted: boolean;
  message: string;
}

export interface CoachingSelectFormationResponse {
  teamId: string;
  strategy: string;
  formation: string;
  formationAutoAdjusted: boolean;
  message: string;
}

export interface CoachDictionaryItem {
  code: string;
  label: string;
}

export interface CoachDictionaryApiResponse {
  stats: CoachDictionaryItem[];
  strategies: CoachDictionaryItem[];
}