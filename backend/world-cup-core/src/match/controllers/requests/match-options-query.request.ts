import { IsIn, IsOptional } from 'class-validator';

export class MatchOptionsQueryRequests {
  @IsOptional()
  @IsIn(['es', 'en'])
  lang?: string;
}