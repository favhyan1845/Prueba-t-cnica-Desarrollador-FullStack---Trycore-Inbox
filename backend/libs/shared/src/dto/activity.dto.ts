import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateActivityDto {
  @ApiProperty({
    description: 'Nombre de la actividad',
    example: 'Desarrollo API REST NestJS',
    minLength: 2,
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({
    description: 'Presupuesto total planificado (BAC - Budget at Completion)',
    example: 20000,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  bac!: number;

  @ApiProperty({
    description: 'Porcentaje de avance planificado a la fecha de corte (0 a 100)',
    example: 80,
    minimum: 0,
    maximum: 100,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  plannedProgress!: number;

  @ApiProperty({
    description: 'Porcentaje de avance real completado (0 a 100)',
    example: 60,
    minimum: 0,
    maximum: 100,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  actualProgress!: number;

  @ApiProperty({
    description: 'Costo real incurrido hasta la fecha (AC - Actual Cost)',
    example: 15000,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  actualCost!: number;
}

export class UpdateActivityDto extends PartialType(CreateActivityDto) {}
