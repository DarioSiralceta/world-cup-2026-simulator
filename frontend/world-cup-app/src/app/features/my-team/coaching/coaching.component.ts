import { Component, OnInit } from '@angular/core';
import { CoachingService } from './service/coaching.service';

@Component({
  selector: 'app-coaching-page',
  standalone: false,
  templateUrl: './coaching.component.html',
  styleUrls: ['./coaching.component.css'],
})
export class CoachingPageComponent implements OnInit {

  constructor(private coachingService: CoachingService) {}

  get pageState() {
    return this.coachingService.getViewModel();
  }

  get selectedStrategyInfo() 
  {
    return this.pageState.strategies.find(
      strategy => strategy.strategy === this.pageState.selectedStrategy
    );

  }

  ngOnInit() {
    this.coachingService.initialize();
  }

  onStrategyChange(strategy: string) 
  {
    this.coachingService.selectStrategy(strategy);
  }

  onFormationChange(formation: string) 
  {
    this.coachingService.selectFormation(formation);
  }

  resetTactics() {
    this.coachingService.resetTactics();
  }

  getSelectedFormation() 
  {
    return this.pageState.formations.find(
      formation => formation.formation === this.pageState.selectedFormation
    );

  }

  getStrategyLabelByCode(strategyCode: string): string {
    const strategy = this.pageState.strategies.find(
      item => item.strategy === strategyCode
    );

    return strategy?.label ?? strategyCode;
  }

  getStatLabel(code: string): string {
    const stat = this.pageState.statLabels.find(
        item => item.code === code
      );

    return stat?.label ?? code;
  }

  get hasData(): boolean {
    return !!this.pageState.coach;
  }

}