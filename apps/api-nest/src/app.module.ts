import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { appConfig } from './config/app.config';
import { validate } from './config/env.validation';
import { TasksModule } from './tasks/tasks.module';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { PrismaModule } from './prisma.module';
import { PrismaService } from './prisma.service';
import { createAuth } from './lib/auth';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
      load: [appConfig],
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule.forRootAsync({
      inject: [PrismaService, ConfigService],
      useFactory: (prisma: PrismaService, configService: ConfigService) => ({
        auth: createAuth(prisma, configService.getOrThrow('app')),
      }),
    }),
    TasksModule,
  ],
})
export class AppModule {}
