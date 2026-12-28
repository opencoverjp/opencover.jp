import { fail } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { dev } from '$app/env';
import { CONTACT_TO_ADDRESS } from '$app/env/private';
import { verifyTurnstile } from '#lib/server/turnstile.ts';
import { isStaging } from '#lib/staging.ts';
import type { Actions } from './$types';

const FROM = { email: 'contact@opencover.jp', name: 'opencover お問い合わせフォーム' };

const sendErrorMessage = '送信できませんでした。時間をおいてもう一度お試しください。';

const LIMITS = { name: 100, email: 254, message: 5000 } as const;
/** 本文中の URL がこれより多ければスパムとみなす */
const MAX_URLS = 3;

type Field = 'name' | 'email' | 'message';
type Values = Record<Field, string>;
type Errors = Partial<Record<Field | 'turnstile' | 'form', string>>;

function validate(values: Values): Errors {
	const errors: Errors = {};
	if (!values.name) errors.name = 'お名前を入力してください。';
	else if (values.name.length > LIMITS.name) errors.name = `お名前は${LIMITS.name}文字以内で入力してください。`;

	if (!values.email) errors.email = 'メールアドレスを入力してください。';
	else if (values.email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
		errors.email = 'メールアドレスの形式が正しくありません。';

	if (!values.message) errors.message = 'お問い合わせ内容を入力してください。';
	else if (values.message.length > LIMITS.message)
		errors.message = `お問い合わせ内容は${LIMITS.message}文字以内で入力してください。`;
	else if ((values.message.match(/https?:\/\//gi) ?? []).length > MAX_URLS)
		errors.message = `URLは${MAX_URLS}件までにしてください。`;
	return errors;
}

/** 失敗の返し方を1つにまとめる(画面側で errors の型が揃うように) */
function failWith(status: number, values: Values, errors: Errors) {
	return fail(status, { values, errors });
}

function formatJst(date: Date): string {
	return date.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
}

export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const text = (key: string) => String(data.get(key) ?? '').trim();
		const values: Values = {
			// 件名にも使うので改行を除く(ヘッダーに改行を入れさせない)
			name: text('name').replace(/[\r\n]+/g, ' '),
			email: text('email'),
			message: text('message')
		};

		// ハニーポット: 人には見えない欄。値が入っていれば bot なので、成功したように見せて捨てる
		if (text('website')) return { sent: true };

		const errors = validate(values);
		if (Object.keys(errors).length > 0) return failWith(400, values, errors);

		const ip = request.headers.get('CF-Connecting-IP');
		if (!(await verifyTurnstile(text('cf-turnstile-response'), ip))) {
			return failWith(400, values, { turnstile: '確認に失敗しました。もう一度お試しください。' });
		}

		const subject = `${isStaging ? '[staging] ' : ''}[opencover] お問い合わせ: ${values.name}`;
		const body = [
			`お名前: ${values.name}`,
			`メール: ${values.email}`,
			`受信日時: ${formatJst(new Date())}`,
			`User-Agent: ${request.headers.get('User-Agent') ?? ''}`,
			'',
			'--- お問い合わせ内容 ---',
			values.message,
			''
		].join('\n');

		const mailer = env.EMAIL;
		if (!mailer) {
			// `vite dev` には send_email バインディングが無いので、送らずに中身を出す
			if (dev) {
				console.log(`[contact] (dev) メールは送らない\nSubject: ${subject}\nReply-To: ${values.email}\n\n${body}`);
				return { sent: true };
			}
			console.error('[contact] EMAIL binding is missing');
			return failWith(500, values, { form: sendErrorMessage });
		}
		// 開発中のローカルの send_email は実際には配信しないので、未設定ならダミーの宛先で動かす
		const to = CONTACT_TO_ADDRESS || (dev ? 'contact-dev@example.com' : '');
		if (!to) {
			console.error('[contact] CONTACT_TO_ADDRESS is not set');
			return failWith(500, values, { form: sendErrorMessage });
		}

		try {
			await mailer.send({
				from: FROM,
				to,
				replyTo: values.email,
				subject,
				text: body
			});
		} catch (e) {
			const code = (e as { code?: string }).code;
			console.error('[contact] send failed', code, e);
			return failWith(500, values, { form: sendErrorMessage });
		}

		return { sent: true };
	}
} satisfies Actions;
