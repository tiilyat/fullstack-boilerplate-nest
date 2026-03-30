import { ApiProperty } from '@nestjs/swagger';
import type { Type } from '@nestjs/common';

export class PaginationMeta {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNextPage: boolean;

  @ApiProperty({ example: false })
  hasPreviousPage: boolean;
}

export class PaginatedResponse<T> {
  data: T[];

  @ApiProperty({ type: PaginationMeta })
  meta: PaginationMeta;

  constructor(data: T[], total: number, page: number, limit: number) {
    const totalPages = Math.ceil(total / limit);
    this.data = data;
    this.meta = {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }
}

/**
 * Creates a concrete Swagger-compatible class for PaginatedResponse<T>.
 * Usage: `const PaginatedTasks = createPaginatedResponseType(Task);`
 */
export function createPaginatedResponseType<T>(
  itemType: Type<T>,
): Type<PaginatedResponse<T>> {
  class PaginatedResponseHost extends PaginatedResponse<T> {
    @ApiProperty({ type: [itemType] })
    declare data: T[];
  }

  Object.defineProperty(PaginatedResponseHost, 'name', {
    value: `Paginated${itemType.name}Response`,
  });

  return PaginatedResponseHost;
}
