export {};

declare global {
  namespace App {
    interface Platform {
      env: {
        BIB: {
          search(isbn: string): Promise<Response>;
        };
        STYLE: {
          resolveName(name: string): Promise<string>;
          getStyle(name: string): Promise<any>;
        };
        /** oc-image (src/lib/server/upstream.ts imageFetch) */
        IMAGE?: {
          fetch(request: Request): Promise<Response>;
        };
        /** oc-image の OgImages エントリポイント(src/lib/server/og.ts) */
        OG?: {
          shelf(isbns: string, options?: { bgColor?: string }): Promise<Response>;
        };
      };
      context?: { waitUntil(promise: Promise<unknown>): void };
      caches?: { default: Cache };
    }
  }
}
