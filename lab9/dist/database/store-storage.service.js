"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var StoreStorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoreStorageService = void 0;
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
let StoreStorageService = StoreStorageService_1 = class StoreStorageService {
    logger = new common_1.Logger(StoreStorageService_1.name);
    memory = new Map();
    pool;
    async onModuleInit() {
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
            this.logger.warn('DATABASE_URL is not set; using in-memory storage. Set it to enable PostgreSQL.');
            return;
        }
        this.pool = new pg_1.Pool({ connectionString });
        try {
            await this.pool.query(`
        CREATE TABLE IF NOT EXISTS store_data (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL
        )
      `);
            this.logger.log('Connected to PostgreSQL');
        }
        catch (error) {
            await this.pool.end();
            this.pool = undefined;
            throw error;
        }
    }
    async onModuleDestroy() {
        await this.pool?.end();
    }
    async read(key, initialValue) {
        if (!this.pool) {
            if (!this.memory.has(key)) {
                this.memory.set(key, initialValue);
            }
            return this.memory.get(key);
        }
        await this.pool.query('INSERT INTO store_data (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING', [key, JSON.stringify(initialValue)]);
        const result = await this.pool.query('SELECT value FROM store_data WHERE key = $1', [key]);
        return result.rows[0].value;
    }
    async write(key, value) {
        if (!this.pool) {
            this.memory.set(key, value);
            return;
        }
        await this.pool.query(`INSERT INTO store_data (key, value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [key, JSON.stringify(value)]);
    }
};
exports.StoreStorageService = StoreStorageService;
exports.StoreStorageService = StoreStorageService = StoreStorageService_1 = __decorate([
    (0, common_1.Injectable)()
], StoreStorageService);
//# sourceMappingURL=store-storage.service.js.map