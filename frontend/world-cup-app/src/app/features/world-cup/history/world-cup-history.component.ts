import { Component,inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { WorldCupHistoryViewModel } from './model/world-cup-history-view-model.interface';
import { WorldCupHistoryService } from './service/world-cup-history.service';
import { UiVisualsService } from 'src/app/core/services/ui-visuals.service';

interface CoreErrorBody {
  responseMessage?: { messageCode?: string; message?: string };
}

const DEFAULT_ERROR_MESSAGE = 'Error cargando el historial de mundiales';

@Component({
  selector: 'app-world-cup-history-page',
  standalone: false,
  templateUrl: './world-cup-history.component.html',
  styleUrls: ['./world-cup-history.component.css'],
})
export class WorldCupHistoryPageComponent 
{
  private readonly historyService = inject(WorldCupHistoryService);
  public readonly uiVisuals = inject(UiVisualsService);
  
  public historyData?: WorldCupHistoryViewModel;
  public hasError = false;
  public errorMessage = DEFAULT_ERROR_MESSAGE;

  ngOnInit(): void {
    this.historyService.getData().subscribe({
      next: (data: WorldCupHistoryViewModel) => {
        this.historyData = data;
      },
      error: (err: HttpErrorResponse) => {
        this.hasError = true;
        this.errorMessage = this.resolveErrorMessage(err);
      }
    });
  }

  private resolveErrorMessage(err: HttpErrorResponse): string {
    const body = err.error as CoreErrorBody | null;
    return body?.responseMessage?.message ?? DEFAULT_ERROR_MESSAGE;
  }
}

