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
  riskAppetite: number;
  gameManagement: number;
  adaptability: number;
  pressingBias: number;
  possessionBias: number;
  defenseBias: number;
  maxStrategyChanges: number;
}

export interface CoachingApiResponse {
  coach: CoachingCoach;

  stats: {
    attack?: number;
    defense?: number;
    midfield?: number;
    overall?: number;
    current_strategy?: string;
    current_formation?: string;
  };
   strategies: CoachingStrategyCatalogItem[];
   formations: CoachingFormationCatalogItem[];
   statLabels: CoachingStatLabel[];
   coachingChanges: CoachingChanges;

}

export interface CoachingTeamStats {
  attack: number;
  defense: number;
  midfield: number;
  overall: number;
  current_strategy: string;
  current_formation: string;
}

export interface CoachingStrategyCatalogItem {
  strategy: string;
  label: string;
  description: string;
  compatibleFormations: string[];
  strategyLineImpact?: CoachingStrategyLineImpact;
}

export interface CoachingStrategyLineImpact {
  attack: number;
  defense: number;
  midfield: number;
}

export interface CoachingFormationCatalogItem {
  formation: string;
  description: string;
  compatibleStrategies: string[];
}

export interface CoachingStatLabel {
  code: string;
  label: string;
}

export interface CoachingChanges {
  attackImpact: number;
  defenseImpact: number;
  midfieldImpact: number;

  finalAttack: number;
  finalDefense: number;
  finalMidfield: number;

  compatibilityPenalty: number;
  isCompatible: boolean;
}
