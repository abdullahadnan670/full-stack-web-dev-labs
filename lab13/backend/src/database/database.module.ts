import { Global, Module } from '@nestjs/common';
import { StoreStorageService } from './store-storage.service';

@Global()
@Module({
  providers: [StoreStorageService],
  exports: [StoreStorageService],
})
export class DatabaseModule {}
