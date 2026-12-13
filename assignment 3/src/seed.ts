import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseFixFlowStore } from './storage/database-fixflow.store';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  const store = app.get(DatabaseFixFlowStore);
  await store.reset(true);

  const [users, categories, requests] = await Promise.all([
    store.listUsers(),
    store.listCategories(false),
    store.listRequests(),
  ]);

  console.log('FixFlow PostgreSQL database seed completed:');
  console.log(`- Users: ${users.length} (2 requesters, 3 technicians, 1 dispatcher)`);
  console.log(`- Categories: ${categories.length} (${categories.map((c) => c.name).join(', ')})`);
  console.log(`- Representative Requests: ${requests.length}`);
  console.log('Demo password for all seeded accounts: FixFlow123');
  console.log('Seeded accounts:');
  for (const u of users) {
    console.log(`  * [${u.role}] ${u.email} (id=${u.id})`);
  }

  await app.close();
}

runSeed();
