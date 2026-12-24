import { dev } from '$app/env';

/**
 * Cloudflare Turnstile のサイトキー(公開してよい値)。
 * 開発中は Cloudflare のテスト用キー(必ず通る)を使う。
 * See https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
const PRODUCTION_SITE_KEY = '0x4AAAAAAG_85spFp6CE2I8H';
const TEST_SITE_KEY = '1x00000000000000000000AA';

export const TURNSTILE_SITE_KEY = dev ? TEST_SITE_KEY : PRODUCTION_SITE_KEY;
