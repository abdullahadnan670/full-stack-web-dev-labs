import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseFixFlowStore } from './database-fixflow.store';
import { CategoryEntity } from './entities/category.entity';
import { FeedbackEntity } from './entities/feedback.entity';
import { ServiceRequestEntity } from './entities/service-request.entity';
import { StatusHistoryEntity } from './entities/status-history.entity';
import { UserEntity } from './entities/user.entity';
import { FIXFLOW_STORE } from './storage.tokens';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      CategoryEntity,
      ServiceRequestEntity,
      StatusHistoryEntity,
      FeedbackEntity,
    ]),
  ],
  providers: [
    DatabaseFixFlowStore,
    {
      provide: FIXFLOW_STORE,
      useExisting: DatabaseFixFlowStore,
    },
  ],
  exports: [FIXFLOW_STORE, DatabaseFixFlowStore],
})
export class StorageModule {}
