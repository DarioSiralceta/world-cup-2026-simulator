import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class StartFinalRequest {
  @ApiProperty({
    description: 'Team identifier for the final',
    example: 'arg',
  })
  @IsString()
  teamId: string;

  @ApiProperty({
    description: 'Language for the final response',
    example: 'es',
  })
  @IsString()
  lang: string;
}