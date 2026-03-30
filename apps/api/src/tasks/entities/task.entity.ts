import { Exclude } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class Task {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Buy groceries' })
  title: string;

  @ApiProperty({ example: false })
  completed: boolean;

  @ApiPropertyOptional({
    example: 'Milk, eggs, bread',
    type: 'string',
    nullable: true,
  })
  description: string | null;

  @Exclude()
  userId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @Exclude()
  deletedAt: Date | null;

  constructor(partial: Partial<Task>) {
    Object.assign(this, partial);
  }
}
