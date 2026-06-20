import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SelectFormationRequest {
  @ApiProperty({ example: '4-3-3' })
  @IsString()
  formation: string;

}