import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, finalize, map, of, switchMap, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { AdminService } from '../../../../shared/admin/service/admin.service';
import { RivalsApiResponse } from '../model/rivals-api.interface';
import { RivalsViewModel } from '../model/rivals-view-model.interface';

@Injectable({ providedIn: 'root' })
export class RivalsService extends BaseApiService {
  private readonly adminService = inject(AdminService);

  private readonly pageState: RivalsViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    selectedTeamLabel: 'COL',
    totalRivals: 0,
    rivals: [],
  };

  private hasInitialized = false;

  getViewModel(): RivalsViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadRivals().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();
    this.pageState.selectedTeamLabel = this.adminService.getCurrentTeam()?.name ?? 'COL';

    this.adminService.currentTeam$.subscribe((team) => {
      this.pageState.selectedTeamLabel = team?.name ?? 'COL';
    });

    combineLatest([this.appContextService.currentTeamId$, this.appContextService.lang$])
      .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === 'en' ? 'en' : 'es')),
        switchMap(() => this.loadRivals()),
      )
      .subscribe();
  }

  private loadRivals(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<RivalsApiResponse>('/my-team/rivals', { lang }).pipe(
      map((response) => response.data),
      tap((payload) => {
        this.pageState.rivals = payload?.rivals ?? [];
        this.pageState.totalRivals = payload?.totalRivals ?? 0;
      }),
      map(() => undefined),
      catchError(() => {
        this.pageState.rivals = [];
        this.pageState.totalRivals = 0;
        this.pageState.errorMessage = 'No se pudieron cargar los rivales históricos. Intenta nuevamente.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }
}
