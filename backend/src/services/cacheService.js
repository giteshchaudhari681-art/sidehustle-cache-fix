class CacheService {
  constructor({ defaultTtlMs = 60_000, cleanupIntervalMs = 30_000 } = {}) {
    this.defaultTtlMs = defaultTtlMs;
    this.store = new Map();
    this.cleanupTimer = setInterval(() => this.cleanupExpiredEntries(), cleanupIntervalMs);

    if (typeof this.cleanupTimer.unref === 'function') {
      this.cleanupTimer.unref();
    }
  }

  get(key) {
    const entry = this.store.get(key);

    if (!entry) {
      return null;
    }

    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    if (value === null || value === undefined) {
      return false;
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });

    return true;
  }

  delete(key) {
    this.store.delete(key);
  }

  deleteByPrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  cleanupExpiredEntries() {
    const now = Date.now();

    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt <= now) {
        this.store.delete(key);
      }
    }
  }
}

module.exports = CacheService;
