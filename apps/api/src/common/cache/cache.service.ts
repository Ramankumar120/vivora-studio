import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redis: Redis | null = null;
  private redisAvailable = false;
  private readonly memoryFallback = new Map<string, MemoryEntry>();

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL');
    if (redisUrl && process.env.NODE_ENV !== 'test') {
      try {
        this.redis = new Redis(redisUrl, {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
        });
        this.redis.on('ready', () => {
          this.redisAvailable = true;
          this.logger.log('Connected to Redis cache.');
        });
        this.redis.on('error', (err) => {
          if (this.redisAvailable) {
            this.logger.warn(`Redis connection lost, using in-memory fallback: ${err.message}`);
          }
          this.redisAvailable = false;
        });
        this.redis.connect().catch(() => {
          this.redisAvailable = false;
        });
      } catch {
        this.redisAvailable = false;
      }
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.redis && this.redisAvailable) {
      try {
        const raw = await this.redis.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        this.redisAvailable = false;
      }
    }
    const entry = this.memoryFallback.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryFallback.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.redis && this.redisAvailable) {
      try {
        await this.redis.set(key, serialized, 'EX', ttlSeconds);
        return;
      } catch {
        this.redisAvailable = false;
      }
    }
    this.memoryFallback.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    this.memoryFallback.delete(key);
    if (this.redis && this.redisAvailable) {
      try {
        await this.redis.del(key);
      } catch {
        this.redisAvailable = false;
      }
    }
  }

  async delByPrefix(prefix: string): Promise<void> {
    for (const k of this.memoryFallback.keys()) {
      if (k.startsWith(prefix)) {
        this.memoryFallback.delete(k);
      }
    }
    if (this.redis && this.redisAvailable) {
      try {
        const keys = await this.redis.keys(`${prefix}*`);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch {
        this.redisAvailable = false;
      }
    }
  }

  isRedisConnected(): boolean {
    return this.redisAvailable;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redis) {
      await this.redis.quit().catch(() => undefined);
    }
  }
}
