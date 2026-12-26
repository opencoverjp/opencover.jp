declare global {
  /** Workers の Cache API(開発サーバーでは無いことがある) */
  interface CacheStorage {
    readonly default?: Cache;
  }
  interface Window {
    /** Google タグマネージャーへ渡すイベント */
    dataLayer?: Record<string, unknown>[];
  }
}

export {};
