import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SelectStrategyRequest {
  @ApiProperty({ example: 'col' })
  @IsString()
  teamId: string;

  @ApiProperty({ example: 'ATTACK' })
  @IsString()
  strategy: string

  @ApiPropertyOptional({ example: 'es' })
  @IsOptional()
  @IsString()
  lang?: string

 
}


