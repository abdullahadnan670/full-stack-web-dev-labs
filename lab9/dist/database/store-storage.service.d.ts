import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
export declare class StoreStorageService implements OnModuleInit, OnModuleDestroy {
    private readonly logger;
    private readonly memory;
    private pool?;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    read<T>(key: string, initialValue: T): Promise<T>;
    write<T>(key: string, value: T): Promise<void>;
}
