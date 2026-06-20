export interface MatchResponse {
  matchId: string,
  teamId: string,
  teamName: string,
  opponentId: string,
  opponentName: string,
  messageItems: MessageItem[],
  score: string,
  minute: number,
  turn: number,
  zone: string,
  possession: string,
  ballCarrier: string,
  teamStrategy: string,
  teamFormation: string,
  teamCoachName: string,
  teamCoachProfile: string,
  opponentStrategy: string,
  opponentFormation: string,
  opponentCoachName: string,
  opponentCoachProfile: string,
  eventType: string,
  options: MatchOption[],
  isFinished: boolean,
  result: null

}


export interface MessageItem {
  messageKey: string|null,
  type: string,
  text: string,
  minute: number,
  turn: number,
  teamId: string,
  teamName: string,
  playerName: string|null


}

export interface MatchOption {
  index: number
  action: string
  label: string

}


