import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { CategoriesModule } from './categories/categories.module';
import { CategoriesService } from './categories/categories.service';
import { StorageModule } from './storage/storage.module';
import { FIXFLOW_STORE } from './storage/storage.tokens';
import { CategoryRecord, FixFlowStore } from './storage/storage.types';

/**
 * Demonstrates replacing the FIXFLOW_STORE token binding with a second small
 * fake implementation without editing any business-service code.
 */
describe('FIXFLOW_STORE Token Replacement', () => {
  it('replaces InMemoryFixFlowStore with a minimal fake FixFlowStore via DI token', async () => {
    const fakeCategories: CategoryRecord[] = [
      {
        id: 99,
        name: 'Fake Lab Category',
        description: 'Provided by an alternate fake storage implementation',
        active: true,
        createdAt: new Date('2026-11-01T00:00:00.000Z'),
        updatedAt: new Date('2026-11-01T00:00:00.000Z'),
      },
    ];

    const fakeStore: Partial<FixFlowStore> = {
      listCategories: async () => fakeCategories,
      findCategoryById: async (id: number) =>
        fakeCategories.find((c) => c.id === id),
      findCategoryByName: async (name: string) =>
        fakeCategories.find((c) => c.name.toLowerCase() === name),
      withLock: async <T>(_key: string, fn: () => Promise<T>) => fn(),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        StorageModule,
        CategoriesModule,
      ],
    })
      .overrideProvider(FIXFLOW_STORE)
      .useValue(fakeStore)
      .compile();

    const categoriesService = moduleRef.get(CategoriesService);
    const active = await categoriesService.listActive();

    expect(active).toHaveLength(1);
    expect(active[0].id).toBe(99);
    expect(active[0].name).toBe('Fake Lab Category');

    await moduleRef.close();
  });
});
