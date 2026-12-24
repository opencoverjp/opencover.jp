import { dev } from '$app/env';
import { TURNSTILE_SECRET_KEY } from '$app/env/private';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** 開発用のテストシークレット(必ず通る)。See https://developers.cloudflare.com/turnstile/troubleshooting/testing/ */
const TEST_SECRET_KEY = '1x0000000000000000000000000000000AA';

/**
 * Turnstile のトークンをサーバー側で確かめる。
 * トークンは1回しか使えず、発行から5分で切れる。
 */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
	const secret = TURNSTILE_SECRET_KEY || (dev ? TEST_SECRET_KEY : '');
	if (!secret) {
		console.error('TURNSTILE_SECRET_KEY is not set');
		return false;
	}
	if (!token) return false;

	const body = new FormData();
	body.append('secret', secret);
	body.append('response', token);
	if (ip) body.append('remoteip', ip);

	try {
		const res = await fetch(SITEVERIFY_URL, { method: 'POST', body });
		if (!res.ok) return false;
		const outcome = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
		if (!outcome.success) console.warn('Turnstile rejected', outcome['error-codes']);
		return outcome.success === true;
	} catch (e) {
		console.error('Turnstile siteverify failed', e);
		return false;
	}
}
