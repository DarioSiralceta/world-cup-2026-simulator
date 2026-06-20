export class RivalCardModel {
  id: string;
  name: string;
  flag: string;
  confederation: string;
  overallRating: number;
  strategy: string;
  formation: string;
  coachName: string;
  captainName: string;

  constructor(data: RivalCardModel) {
    Object.assign(this, data);
  }
}

export class RivalsModel {
  teamId: string;
  totalRivals: number;
  rivals: RivalCardModel[];

  constructor(data: RivalsModel) {
    Object.assign(this, data);
  }
}
