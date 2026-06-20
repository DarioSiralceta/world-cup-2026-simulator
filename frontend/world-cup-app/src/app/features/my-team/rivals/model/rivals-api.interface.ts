export interface RivalItem {
  id: string;
  name: string;
  flag: string;
  confederation: string;
  overallRating: number;
  strategy: string;
  formation: string;
  coachName: string;
  captainName: string;
}

export interface RivalsApiResponse {
  teamId: string;
  totalRivals: number;
  rivals: RivalItem[];
}
