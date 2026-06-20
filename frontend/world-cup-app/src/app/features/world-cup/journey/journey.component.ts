import { Component, OnInit } from '@angular/core';
import { JourneyService } from './service/journey.service';
import { JourneyResultStyle } from './model/journey-api.interface';
import { JourneyViewModel } from './model/journey-view-model.interface';

@Component({
  selector: 'app-journey-page',
  standalone: false,
  templateUrl: './journey.component.html',
  styleUrls: ['./journey.component.css'],
})
export class JourneyPageComponent implements OnInit {
  constructor(private readonly pageService: JourneyService) {}

  get pageState(): JourneyViewModel {
    return this.pageService.getViewModel();
  }

  ngOnInit(): void {
    this.pageService.initialize();
  }

  getResultBadgeClass(style: JourneyResultStyle): string {
    return { WIN: 'j-win', LOSS: 'j-loss', DRAW: 'j-draw', PENDING: 'j-pend' }[style] ?? 'j-pend';
  }

}