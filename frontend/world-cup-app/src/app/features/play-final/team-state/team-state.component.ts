import { Component, OnInit } from '@angular/core';
import { TeamStateService } from './service/team-state.service';

@Component({
  selector: 'app-team-state-page',
  standalone: false,
  templateUrl: './team-state.component.html',
  styleUrls: ['./team-state.component.css'],
})
export class TeamStatePageComponent implements OnInit {
  constructor(private readonly teamStateService: TeamStateService) {}

  get data(): any {
    return this.teamStateService.getData();
  }

  ngOnInit(): void {
    this.teamStateService.loadTeamState().subscribe();
  }

  getTeams(): any[] {
    if (!this.data) {
      return [];
    }

    return [this.data.team, this.data.opponent];
  }

  getStarters(team: any): any[] {
    return team?.onField ?? team?.starters ?? [];
  }

  getSubstitutes(team: any): any[] {
    return team?.bench ?? [];
  }

  getAttack(team: any): number {
    return team?.tacticalBreakdown?.effectiveTeamLine?.attack ?? 0;
  }

  getDefense(team: any): number {
    return team?.tacticalBreakdown?.effectiveTeamLine?.defense ?? 0;
  }

  getMidfield(team: any): number {
    return team?.tacticalBreakdown?.effectiveTeamLine?.midfield ?? 0;
  }

  energyLabel(value: number): string {
    if (value >= 70) {
      return 'Alto';
    }

    if (value >= 40) {
      return 'Medio';
    }

    return 'Bajo';
  }
}