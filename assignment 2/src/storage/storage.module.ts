import { Global, Module } from '@nestjs/common';
import { InMemoryFixFlowStore } from './in-memory-fixflow.store';
import { FIXFLOW_STORE } from './storage.tokens';

@Global()
@Module({
  providers: [
    InMemoryFixFlowStore,
    {
      provide: FIXFLOW_STORE,
      useExisting: InMemoryFixFlowStore,
    },
  ],
  exports: [FIXFLOW_STORE, InMemoryFixFlowStore],
})
export class StorageModule {}
