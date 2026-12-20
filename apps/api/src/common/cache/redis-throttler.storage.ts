import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerStorage } from '@nestjs/throttler';
import Redis from 'ioredis';

interface ThrottlerStorageRecord {
  totalHits: number;
  timeToExpire: number;
  isBlocked: boolean;
  timeToBlockExpire: number;
}

/**
 * Distributed Redis-backed ThrottlerStorage with automatic in-memory fallback
 * when Redis is unavailable or in isolated unit test environments.
 */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage, OnModuleDestroy {
  private readonly logger = new Logger(RedisThrottlerStorage.name);
  private redis: Redis | null = null;
  private redisAvailable = false;
  private readonly memoryStore = new Map<string, { hits: number; expiresAt: number; blockedUntil: number }>();

  constructor(configService: ConfigService) {
    const redisUrl = configService.get<string>('REDIS_URL');
    if (redisUrl && process.env.NODE_ENV !== 'test') {
      try {
        this.redis = new Redis(redisUrl, {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
        });
        this.redis.on('ready', () => {
          this.redisAvailable = true;
          this.logger.log('Distributed rate limiter connected to Redis.');
        });
        this.redis.on('error', () => {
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

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const namespacedKey = `vyora:throttle:${throttlerName}:${key}`;
    const blockKey = `${namespacedKey}:block`;

    if (this.redis && this.redisAvailable) {
      try {
        const blockTtlMs = await this.redis.pttl(blockKey);
        if (blockTtlMs > 0) {
          return {
            totalHits: limit + 1,
            timeToExpire: Math.ceil(blockTtlMs / 1000),
            isBlocked: true,
            timeToBlockExpire: Math.ceil(blockTtlMs / 1000),
          };
        }

        const totalHits = await this.redis.incr(namespacedKey);
        let pttlMs = await this.redis.pttl(namespacedKey);
        if (totalHits === 1 || pttlMs < 0) {
          await this.redis.pexpire(namespacedKey, ttl);
          pttlMs = ttl;
        }

        let isBlocked = false;
        let timeToBlockExpire = 0;
        if (totalHits > limit && blockDuration > 0) {
          await this.redis.set(blockKey, '1', 'PX', blockDuration);
          isBlocked = true;
          timeToBlockExpire = Math.ceil(blockDuration / 1000);
        }

        return {
          totalHits,
          timeToExpire: Math.max(1, Math.ceil(pttlMs / 1000)),
          isBlocked,
          timeToBlockExpire,
        };
      } catch {
        this.redisAvailable = false;
      }
    }

    const now = Date.now();
    const existing = this.memoryStore.get(namespacedKey);
    if (!existing || now > existing.expiresAt) {
      const next = { hits: 1, expiresAt: now + ttl, blockedUntil: 0 };
      this.memoryStore.set(namespacedKey, next);
      return {
        totalHits: 1,
        timeToExpire: Math.max(1, Math.ceil(ttl / 1000)),
        isBlocked: false,
        timeToBlockExpire: 0,
      };
    }

    if (existing.blockedUntil > now) {
      const rem = Math.ceil((existing.blockedUntil - now) / 1000);
      return {
        totalHits: limit + 1,
        timeToExpire: rem,
        isBlocked: true,
        timeToBlockExpire: rem,
      };
    }

    existing.hits += 1;
    let isBlocked = false;
    let timeToBlockExpire = 0;
    if (existing.hits > limit && blockDuration > 0) {
      existing.blockedUntil = now + blockDuration;
      isBlocked = true;
      timeToBlockExpire = Math.ceil(blockDuration / 1000);
    }

    return {
      totalHits: existing.hits,
      timeToExpire: Math.max(1, Math.ceil((existing.expiresAt - now) / 1000)),
      isBlocked,
      timeToBlockExpire,
    };
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redis) {
      await this.redis.quit().catch(() => undefined);
    }
  }
}
