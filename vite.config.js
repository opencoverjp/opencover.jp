import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Cloudflare の設定は wrangler.jsonc。See https://svelte.dev/docs/kit/adapter-cloudflare
			adapter: adapter(),

			prerender: {
				handleHttpError: 'warn' /* or 'ignore' if you want to ignore 404s */
			},
			csp: {
				mode: 'hash' /* nonceではなくhash方式を使う */,
				directives: {
					'default-src': ['self'],
					'script-src': [
						'self',
						'unsafe-hashes',
						// Google タグ(src/routes/+layout.svelte)
						'sha256-jKSn83P+hT5OBBXEv63S0x7qVV0r1SSAliFgj5pZLWU=',
						'sha256-7dQwUgLau1NFCCGjfn9FsYptB6ZtWxJin6VohGIu20I=',
						// 書架ページ(honbaco-ui の ShelfEmbed)が枠の高さを決めるインライン script。
						// honbaco-ui を上げて CSP 違反が出たら、コンソールに出るハッシュに替える
						'sha256-nU8aQu8V8BZ29AwOZL43S8Huqx7NfP8MMyQigIWbKQM=',
						'https://www.googletagmanager.com',
						'https://static.cloudflareinsights.com',
						// お問い合わせフォームの Turnstile
						'https://challenges.cloudflare.com'
					],
					'script-src-attr': [
						'unsafe-hashes',
						'sha256-7dQwUgLau1NFCCGjfn9FsYptB6ZtWxJin6VohGIu20I='
					],
					'style-src': ['self', 'unsafe-inline'],
					'img-src': [
						'self',
						'data:',
						'https://image.opencover.jp',
						// 表紙の外部書影(/api/v1/cover が oc-api の /v1/admin/cover から返す)
						'https://cover.openbd.jp',
						'https://books.google.com',
						'https://books.googleusercontent.com',
						// Google Analytics 4 / GTM のビーコン
						'https://*.google-analytics.com',
						'https://*.googletagmanager.com'
					],
					'font-src': ['self', 'data:'],
					'connect-src': [
						'self',
						'https://cloudflareinsights.com',
						// ランダム入力の ISBN(/v1/random-isbn)をブラウザから直接取得する
						'https://image.opencover.jp',
						// Google Analytics 4 / GTM の計測送信先
						'https://*.google-analytics.com',
						'https://*.analytics.google.com',
						'https://*.googletagmanager.com'
					],
					'frame-src': ['self', 'https://www.googletagmanager.com', 'https://challenges.cloudflare.com'],
					'object-src': ['none']
				}
			}
		})
	],
	server: {
		host: true
	}
});
