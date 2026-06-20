import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';



export class SelectFormationRequest {
  @ApiProperty({ example: 'col' })
  @IsString()
  teamId: string;

  @ApiProperty({ example: '4-3-3' })
  @IsString()
  formation: string;

  @ApiPropertyOptional({ example: 'es' })
  @IsOptional()
  @IsString()
  lang?: string;
}