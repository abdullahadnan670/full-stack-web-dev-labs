import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class StoreStorageService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(StoreStorageService.name);
  private readonly memory = new Map<string, unknown>();
  private pool?: Pool;

  async onModuleInit(): Promise<void> {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      this.logger.warn(
        'DATABASE_URL is not set; using in-memory storage. Set it to enable PostgreSQL.',
      );
      return;
    }

    this.pool = new Pool({ connectionString });
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS store_data (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL
        )
      `);
      this.logger.log('Connected to PostgreSQL');
    } catch (error) {
      await this.pool.end();
      this.pool = undefined;
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
  }

  async read<T>(key: string, initialValue: T): Promise<T> {
    if (!this.pool) {
      if (!this.memory.has(key)) {
        this.memory.set(key, initialValue);
      }
      return this.memory.get(key) as T;
    }

    await this.pool.query(
      'INSERT INTO store_data (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING',
      [key, JSON.stringify(initialValue)],
    );
    const result = await this.pool.query<{ value: T }>(
      'SELECT value FROM store_data WHERE key = $1',
      [key],
    );
    return result.rows[0].value;
  }

  async write<T>(key: string, value: T): Promise<void> {
    if (!this.pool) {
      this.memory.set(key, value);
      return;
    }

    await this.pool.query(
      `INSERT INTO store_data (key, value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [key, JSON.stringify(value)],
    );
  }
}
