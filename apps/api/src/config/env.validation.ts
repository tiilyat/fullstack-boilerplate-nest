import { plainToInstance } from 'class-transformer';
import {
  IsNumber,
  IsString,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export class EnvironmentVariables {
  @IsNumber()
  @Min(1)
  PORT: number = 8000;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  @MinLength(32)
  BETTER_AUTH_SECRET: string;

  @IsString()
  BETTER_AUTH_URL: string;

  @IsString()
  BETTER_AUTH_TRUSTED_ORIGINS: string;

  @IsString()
  CORS_ALLOW_ORIGINS: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `Environment validation error:\n${errors.map((e) => Object.values(e.constraints ?? {}).join(', ')).join('\n')}`,
    );
  }

  return validatedConfig;
}
