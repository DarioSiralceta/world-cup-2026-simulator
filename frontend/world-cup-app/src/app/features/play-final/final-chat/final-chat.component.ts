import { Component, OnInit } from '@angular/core';
import { FinalChatOptionApiItem } from './model/final-chat-api.interface';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatViewModel } from './model/final-chat-view-model.interface';
import { UiVisualsService } from 'src/app/core/services/ui-visuals.service';

@Component({
  selector: 'app-final-chat-page',
  standalone: false,
  templateUrl: './final-chat.component.html',
  styleUrls: ['./final-chat.component.css'],
})
export class FinalChatPageComponent implements OnInit {
  chatInput = '';
  selectedOptionIndex: number | null = null;
  lastSelectedOptionIndex: number | null = null;

  constructor(private readonly finalChatService: FinalChatService,public readonly uiVisualsService: UiVisualsService,) { }

  get pageState(): FinalChatViewModel {
    return this.finalChatService.getViewModel();
  }

  ngOnInit(): void {
    this.finalChatService.initialize();
  }

  startFinal(): void {
    this.finalChatService.startFinal();
  }

  selectChatOption(option: FinalChatOptionApiItem): void {
    this.chatInput = option.label;
    this.selectedOptionIndex = option.index;
    this.lastSelectedOptionIndex = option.index;
    this.submitChat();
  }

  submitChat(): void {
    const text = this.chatInput.trim();

    if (!text || !this.pageState.data || this.selectedOptionIndex === null) {
      return;
    }

    this.pageState.data.messageItems.push({
      type: 'user',
      text,
      minute: this.pageState.data.minute,
      turn: this.pageState.data.turn,
      teamId: this.pageState.data.teamId,
      teamName: this.pageState.data.teamName,
      playerName: null,
      bubbleRole: 'user',
      icon: '👤',
    });

    this.finalChatService.playTurn(this.selectedOptionIndex);

    this.chatInput = '';
    this.selectedOptionIndex = null;

    setTimeout(() => {
      this.lastSelectedOptionIndex = null;
    }, 600);
  }

  selectedStrategy = '';
  selectedFormation = '';

  onStrategyChange(event: Event): void {
    this.selectedStrategy = (event.target as HTMLSelectElement).value;
  }

  applyStrategy(): void {
    const strategy = this.selectedStrategy || this.pageState.data?.teamStrategy;

    if (!strategy) {
      return;
    }

    this.finalChatService.selectStrategy(strategy);

  }

  onFormationChange(event: Event): void {
    this.selectedFormation = (event.target as HTMLSelectElement).value;
  }

  applyFormation(): void {
    const formation = this.selectedFormation || this.pageState.data?.teamFormation;

    if (!formation) {
      return;
    }

    this.finalChatService.selectFormation(formation);

  }
}
