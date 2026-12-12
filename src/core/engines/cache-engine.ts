export interface CacheEntry<T> {
  value: T;
  createdAtMs: number;
  expiresAtMs: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  evictions: number;
  size: number;
  capacity: number;
  hitRate: number;
}

export class TtlLruCache<T> {
  private store = new Map<string, CacheEntry<T>>();
  private hits = 0;
  private misses = 0;
  private evictions = 0;

  constructor(private readonly capacity: number = 64) {}

  get(key: string, nowMs: number = Date.now()): { hit: true; entry: CacheEntry<T>; ttlRemainingMs: number } | { hit: false } {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return { hit: false };
    }

    if (nowMs >= entry.expiresAtMs) {
      this.store.delete(key);
      this.misses++;
      return { hit: false };
    }

    // Refresh recency for LRU ordering
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits++;
    return {
      hit: true,
      entry,
      ttlRemainingMs: Math.max(0, entry.expiresAtMs - nowMs),
    };
  }

  set(key: string, value: T, ttlMs: number, nowMs: number = Date.now()): CacheEntry<T> {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.capacity) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
        this.evictions++;
      }
    }

    const entry: CacheEntry<T> = {
      value,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + Math.max(500, ttlMs),
    };
    this.store.set(key, entry);
    return entry;
  }

  invalidate(key?: string): number {
    if (key) {
      return this.store.delete(key) ? 1 : 0;
    }
    const cleared = this.store.size;
    this.store.clear();
    return cleared;
  }

  getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      size: this.store.size,
      capacity: this.capacity,
      hitRate: total === 0 ? 0 : Number(((this.hits / total) * 100).toFixed(1)),
    };
  }

  resetStats() {
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }
}
