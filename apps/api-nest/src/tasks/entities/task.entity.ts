import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class Task {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Buy groceries' })
  title: string;

  @ApiProperty({ example: false })
  completed: boolean;

  @ApiPropertyOptional({ example: 'Milk, eggs, bread' })
  description: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
