import { Injectable } from '@angular/core';
import { catchError, of, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';

@Injectable({ providedIn: 'root' })
export class TeamStateService extends BaseApiService {
  private data: any = null;

  getData(): any {
    return this.data;
  }

  loadTeamState() {
    return this.get<any>('/final-match/team-state').pipe(
      tap((response) => {
        this.data = response.data;
      }),
      catchError(() => {
        this.data = null;
        return of(null);
      }),
    );
  }
}