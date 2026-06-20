import { inject, Injectable } from '@angular/core';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { GroupsViewModel } from '../model/groups-view-model.interface';
import { tap } from 'rxjs/internal/operators/tap';
import { catchError, finalize, map, Observable, of } from 'rxjs';
import { GroupsApiResponse } from '../model/groups-api.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { UiVisualsService } from 'src/app/core/services/ui-visuals.service';

@Injectable({ providedIn: 'root' })
export class GroupsService extends BaseApiService {

    private readonly uiVisualService = inject(UiVisualsService);

    private readonly pageState: GroupsViewModel = {
        lang: 'es',
        loading: false,
        errorMessage: '',
        showNoSimulationState: false,
        selectedTeamLabel: '',
        selectedGroup: null,
        selectedGroupData: null,
        groups: [],
    }

    private hasInitialized = false;

    getViewModel(): GroupsViewModel {
        return this.pageState;
    }

    initialize(): void {
        if (this.hasInitialized) {
            this.loadGroups().subscribe();
            return;
        }

        this.hasInitialized = true;
        this.pageState.lang = this.getCurrentLang();
        this.loadGroups().subscribe();
    }

    selectGroup(group: string): void {
        const groupExists = this.pageState.groups.some(item => item.group === group);

        if (!groupExists) {
            return;
        }
        
        this.pageState.selectedGroup = group;
        this.pageState.selectedGroupData = this.pageState.groups.find((item) => item.group === group) ?? null;
    }

    private loadGroups(): Observable<void> {
        const lang = this.getCurrentLang();
        this.pageState.lang = lang;
        this.pageState.loading = true;
        this.pageState.errorMessage = '';
        this.pageState.showNoSimulationState = false;
        this.pageState.selectedGroupData = null;

        return this.get<GroupsApiResponse>('/world-cup/current/groups', { lang }).pipe(
            map((response) => response.data),
            tap((payload) => {
                this.pageState.selectedTeamLabel = payload.teamId;
                this.pageState.selectedGroup = payload.selectedGroup;
                this.pageState.groups = payload.groups ?? [];
                this.pageState.groups.forEach((group) => {
                    group.teams.forEach((team) => {
                        team.teamFlag = this.uiVisualService.getTeamFlag(team.teamId);
                    });
                });
                this.pageState.selectedGroupData =
                    payload.groups?.find((group) => group.group === payload.selectedGroup) ?? null;
                this.pageState.showNoSimulationState = false;
            }),
            map(() => undefined),
            catchError((error: HttpErrorResponse) => {
                if (this.isGroupsUnavailableError(error)) {
                    this.pageState.groups = [];
                    this.pageState.selectedGroup = null;
                    this.pageState.selectedTeamLabel = '';
                    this.pageState.selectedGroupData = null;
                    this.pageState.showNoSimulationState = true;
                    this.pageState.errorMessage = '';
                    return of(undefined);
                }

                this.pageState.groups = [];
                this.pageState.selectedGroup = null;
                this.pageState.selectedTeamLabel = '';
                this.pageState.selectedGroupData = null;
                this.pageState.errorMessage = 'No se pudieron cargar los grupos. Intentá nuevamente.';
                return of(undefined);
            }),
            finalize(() => {
                this.pageState.loading = false;
            }),
        )
    }

    private isGroupsUnavailableError(error: HttpErrorResponse): boolean {
        const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
            ?.responseMessage?.messageCode;

        return messageCode === 'WC_GROUPS_UNAVAILABLE';
    }
}
