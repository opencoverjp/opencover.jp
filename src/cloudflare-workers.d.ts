// Cloudflare の env / waitUntil は adapter-cloudflare が `cloudflare:workers` から渡す。
// `wrangler types` の生成する型(Workers ランタイムの型)は DOM の型とぶつかるので使わず、
// ここで使う分だけ宣言する。wrangler.jsonc のバインディングを変えたらここも直す
declare module 'cloudflare:workers' {
  interface ServiceFetcher {
    fetch(request: Request): Promise<Response>;
  }

  export const env: {
    BIB?: ServiceFetcher;
    STYLE?: ServiceFetcher;
    /** oc-image (src/lib/server/upstream.ts imageFetch) */
    IMAGE?: ServiceFetcher;
    /** oc-image の OgImages エントリポイント(src/lib/server/og.ts) */
    OG?: {
      shelf(isbns: string, options?: { bgColor?: string }): Promise<Response>;
    };
  };

  export function waitUntil(promise: Promise<unknown>): void;
}
