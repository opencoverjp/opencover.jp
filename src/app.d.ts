declare global {
  namespace App {
    interface PageState {
      /** 書架ページで詳細を開いている本の ISBN */
      book?: string;
    }
  }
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
