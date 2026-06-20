export interface RivalBasicApiItem {
  id: string;
  name: string;
  shortCode?: string;
  flag?: string;
}

export interface TeamDetailApiItem {
  id?: string;
  name?: string;
  group?: string;
  footballAssociation?: string;
  rating?: number;
  coach?: string;
  captain?: string;
  strategy?: string;
  formation?: string;
}

export interface CoachApiItem {
  name?: string;
  nationality?: string;
  profile?: string;
  teamId?: string;
}
