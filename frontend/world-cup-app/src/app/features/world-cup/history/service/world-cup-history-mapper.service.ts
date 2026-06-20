import { Injectable } from '@angular/core';
import { 
  WorldCupHistoryApiResponse, 
  HistoricalWorldCupItem, 
  HistoricalPodiumTeamItem, 
  HistoricalPlayerHighlightItem, 
  HistoricalFairPlayHighlightItem 
} from '../model/world-cup-history-api.interface';
import { WorldCupHistoryViewModel } from '../model/world-cup-history-view-model.interface';

@Injectable({
  providedIn: 'root'
})
export class WorldCupHistoryMapperService {


  public toViewModel(
    response: WorldCupHistoryApiResponse, 
    currentLang: 'es' | 'en'
  ): WorldCupHistoryViewModel {
    
    const apiWorldCups = response?.worldCups || [];

    return {
      lang: response?.lang || currentLang,
      totalWorldCups: response?.totalWorldCups ?? apiWorldCups.length,
      
      worldCups: apiWorldCups.map(wc => this.mapWorldCupItem(wc)),

      loading: false,
      errorMessage: '',
      showNoDataState: apiWorldCups.length === 0
    };
  }

 
  private mapWorldCupItem(item: HistoricalWorldCupItem): HistoricalWorldCupItem {
    return {
      worldCupId: item.worldCupId || '',
      worldCupIdShort: item.worldCupIdShort || '',
      finalPlayedAt: item.finalPlayedAt, // Puede ser string o null
      edition: item.edition || 0,
      editionLabel: item.editionLabel || '',
      status: item.status || '',
      statusLabel: item.statusLabel || '',
      totalMatches: item.totalMatches || 0,
      totalGoals: item.totalGoals || 0,
      avgGoalsPerMatch: item.avgGoalsPerMatch || 0,
      yellowCards: item.yellowCards || 0,
      redCards: item.redCards || 0,

      champion: this.mapPodiumTeam(item.champion),
      runnerUp: this.mapPodiumTeam(item.runnerUp),
      thirdPlace: this.mapPodiumTeam(item.thirdPlace),
      fourthPlace: this.mapPodiumTeam(item.fourthPlace),
      
      topScorer: this.mapPlayerHighlight(item.topScorer),
      topAssist: this.mapPlayerHighlight(item.topAssist),
      
      fairPlay: this.mapFairPlayHighlight(item.fairPlay),
      worstFairPlay: this.mapFairPlayHighlight(item.worstFairPlay)
    };
  }


  private mapPodiumTeam(team: HistoricalPodiumTeamItem): HistoricalPodiumTeamItem {
    return {
      teamId: team?.teamId || '',
      teamName: team?.teamName || '',
      flag: team?.flag || '',
      hasData: !!team?.hasData // Forzamos a booleano seguro
    };
  }

 
  private mapPlayerHighlight(player: HistoricalPlayerHighlightItem): HistoricalPlayerHighlightItem {
    return {
      playerName: player?.playerName || '',
      teamId: player?.teamId || '',
      teamName: player?.teamName || '',
      teamFlag: player?.teamFlag || '',
      value: player?.value || 0,
      hasData: !!player?.hasData
    };
  }

 
  private mapFairPlayHighlight(fairPlay: HistoricalFairPlayHighlightItem): HistoricalFairPlayHighlightItem {
    return {
      teamId: fairPlay?.teamId || '',
      teamName: fairPlay?.teamName || '',
      teamFlag: fairPlay?.teamFlag || '',
      fairPlayPoints: fairPlay?.fairPlayPoints || 0,
      yellowCards: fairPlay?.yellowCards || 0,
      redCards: fairPlay?.redCards || 0,
      hasData: !!fairPlay?.hasData
    };
  }
}