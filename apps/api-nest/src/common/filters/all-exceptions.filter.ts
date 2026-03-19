import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import type { Request, Response } from 'express';

interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
}

const PRISMA_ERROR_MAP: Record<
  string,
  { status: number; message: string; error: string }
> = {
  P2002: {
    status: HttpStatus.CONFLICT,
    message: 'A record with this value already exists',
    error: 'Conflict',
  },
  P2025: {
    status: HttpStatus.NOT_FOUND,
    message: 'Record not found',
    error: 'Not Found',
  },
  P2003: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Foreign key constraint failed',
    error: 'Bad Request',
  },
  P2014: {
    status: HttpStatus.BAD_REQUEST,
    message: 'The change would violate a required relation',
    error: 'Bad Request',
  },
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request.url);

    if (errorResponse.statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.url} ${errorResponse.statusCode}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown, path: string): ErrorResponse {
    const timestamp = new Date().toISOString();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : ((exceptionResponse as { message?: string | string[] }).message ??
            exception.message);

      return {
        statusCode: status,
        message: Array.isArray(message) ? message.join('; ') : message,
        error: HttpStatus[status] ?? 'Error',
        timestamp,
        path,
      };
    }

    if (
      exception instanceof Prisma.PrismaClientKnownRequestError &&
      exception.code in PRISMA_ERROR_MAP
    ) {
      const mapped = PRISMA_ERROR_MAP[exception.code];
      return {
        statusCode: mapped.status,
        message: mapped.message,
        error: mapped.error,
        timestamp,
        path,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: 'Internal Server Error',
      timestamp,
      path,
    };
  }
}
