import { DynamicModule, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from '@root/app.controller';
import { AppService } from '@root/app.service';
import { AppConfigModule } from '@common/config/app-config.module';
import { HealthModule } from '@core/health';
import { LoggingModule } from '@common/logging/logging.module';
import { ApiInterceptor } from '@common/api/interceptor/api.interceptor';
import { HttpExceptionFilter } from '@common/api/filter/http-exception.filter';
import { DatabaseModule } from '@common/database';
import { AccountModule } from '@core/account';
import { AuthModule } from '@core/auth/auth.module';

@Module({})
export class AppModule {
  static register(): DynamicModule {
    return {
      module: AppModule,
      imports: [
        AppConfigModule.register(),
        LoggingModule,
        DatabaseModule,
        ThrottlerModule.forRoot([{ name: 'global', ttl: 60_000, limit: 100 }]),
        HealthModule,
        AccountModule,
        AuthModule,
      ],
      controllers: [AppController],
      providers: [
        AppService,
        ApiInterceptor,
        HttpExceptionFilter,
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    };
  }
}
