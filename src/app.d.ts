declare global {
  /** Workers の Cache API(開発サーバーでは無いことがある) */
  interface CacheStorage {
    readonly default?: Cache;
  }
}

export {};
