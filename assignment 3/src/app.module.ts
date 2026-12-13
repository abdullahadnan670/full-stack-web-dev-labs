import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { ResponseWrapperInterceptor } from './common/interceptors/response-wrapper.interceptor';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { ReportsModule } from './reports/reports.module';
import { RequestsModule } from './requests/requests.module';
import { CategoryEntity } from './storage/entities/category.entity';
import { FeedbackEntity } from './storage/entities/feedback.entity';
import { ServiceRequestEntity } from './storage/entities/service-request.entity';
import { StatusHistoryEntity } from './storage/entities/status-history.entity';
import { UserEntity } from './storage/entities/user.entity';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST') || 'localhost',
        port: Number(config.get<string>('DB_PORT')) || 5432,
        username: config.get<string>('DB_USER') || 'postgres',
        password: config.get<string>('DB_PASSWORD') || 'postgres',
        database: config.get<string>('DB_NAME') || 'fixflow',
        ssl:
          config.get<string>('DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
        entities: [
          UserEntity,
          CategoryEntity,
          ServiceRequestEntity,
          StatusHistoryEntity,
          FeedbackEntity,
        ],
        synchronize: true,
      }),
    }),
    StorageModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    RequestsModule,
    ReportsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseWrapperInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
