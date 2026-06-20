import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class PlayTurnRequest {
  @ApiProperty({
    description: 'Index de la opción seleccionada por el usuario',
    example: 2,
  })
  @IsNumber()
  selectedOption: number;

  @ApiPropertyOptional({
    description: 'Idioma de la respuesta',
    example: 'en',
  })
  @IsString()
  @IsOptional()
  lang?: string;
}