export interface MatchStrategyResponse {
    strategy: string
    description: string
    compatibleFormations: string[]
    strategyLineImpact: StrategyLineImpact

}

export interface StrategyLineImpact {
  attack: number
  defense: number
  midfield: number
}