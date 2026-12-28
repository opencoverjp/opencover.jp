import { defineEnvVars } from '@sveltejs/kit/env';

// 実行時に読む秘密の値(.env / Cloudflare の Secrets)。未設定(undefined)も許す。使う側で `?? ''` などにする
export const variables = defineEnvVars({
	// ステージングだけ `staging`(wrangler.jsonc の env.staging)。使う側は src/lib/staging.ts
	ENVIRONMENT: { public: true, schema: (input) => input },
	RAKUTEN_AFFILIATE_ID: { schema: (input) => input },
	RAKUTEN_APPLICATION_ID: { schema: (input) => input },
	RAKUTEN_ACCESS_KEY: { schema: (input) => input },
	VALUECOMMERCE_SID: { schema: (input) => input },
	VALUECOMMERCE_PID_KINOKUNIYA: { schema: (input) => input },
	VALUECOMMERCE_PID_HONTO: { schema: (input) => input },
	ADMIN_API_KEY: { schema: (input) => input },
	// お問い合わせフォーム(src/routes/contact)
	TURNSTILE_SECRET_KEY: { schema: (input) => input },
	CONTACT_TO_ADDRESS: { schema: (input) => input }
});
