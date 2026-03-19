import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ToggleCompletedDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  completed: boolean;
}
