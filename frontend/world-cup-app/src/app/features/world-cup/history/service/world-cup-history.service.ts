import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { WorldCupHistoryMapperService } from './world-cup-history-mapper.service';
import { WorldCupHistoryViewModel } from '../model/world-cup-history-view-model.interface';
import { WorldCupHistoryApiResponse } from '../model/world-cup-history-api.interface';

@Injectable({ providedIn: 'root' })
export class WorldCupHistoryService extends BaseApiService {

  private readonly mapperService = inject(WorldCupHistoryMapperService);

  public getData(): Observable<WorldCupHistoryViewModel> {
    const lang = this.getCurrentLang();

    return this.get<WorldCupHistoryApiResponse>(
      '/world-cup/history', 
      { lang }
    ).pipe(
      map(res => this.mapperService.toViewModel(res.data, lang))
    );
  }
}