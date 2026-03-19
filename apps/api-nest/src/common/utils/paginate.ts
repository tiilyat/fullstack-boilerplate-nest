import type { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginatedResponse } from '../interfaces/paginated-response.interface';

interface PaginateArgs<T> {
  data: T[];
  total: number;
  query: PaginationQueryDto;
}

export function paginate<T>({
  data,
  total,
  query,
}: PaginateArgs<T>): PaginatedResponse<T> {
  return new PaginatedResponse(data, total, query.page, query.limit);
}
