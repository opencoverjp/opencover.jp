<script lang="ts">
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import OgMeta from '#lib/OgMeta.svelte';
  import { TURNSTILE_SITE_KEY } from '#lib/turnstile.ts';
  import type { PageProps } from './$types';

  let { form }: PageProps = $props();

  interface Turnstile {
    render(
      el: HTMLElement,
      options: {
        sitekey: string;
        callback?: (token: string) => void;
        'expired-callback'?: () => void;
        'error-callback'?: () => void;
        language?: string;
      }
    ): string;
    reset(id: string): void;
    remove(id: string): void;
  }
  type TurnstileWindow = Window & { turnstile?: Turnstile };

  const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

  let widgetEl: HTMLDivElement | undefined = $state();
  let widgetId: string | undefined;
  let verified = $state(false);
  let widgetFailed = $state(false);
  let submitting = $state(false);

  /** Turnstile のスクリプトを1回だけ読み込む。ページを行き来しても使い回す */
  function loadTurnstile(): Promise<Turnstile> {
    const w = window as TurnstileWindow;
    if (w.turnstile) return Promise.resolve(w.turnstile);
    return new Promise((resolve, reject) => {
      let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = SCRIPT_SRC;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', () => (w.turnstile ? resolve(w.turnstile) : reject()));
      script.addEventListener('error', () => reject());
    });
  }

  function resetWidget() {
    const turnstile = (window as TurnstileWindow).turnstile;
    if (turnstile && widgetId) turnstile.reset(widgetId);
    verified = false;
  }

  onMount(() => {
    let destroyed = false;
    loadTurnstile()
      .then((turnstile) => {
        if (destroyed || !widgetEl) return;
        widgetId = turnstile.render(widgetEl, {
          sitekey: TURNSTILE_SITE_KEY,
          language: 'ja',
          callback: () => {
            verified = true;
            widgetFailed = false;
          },
          'expired-callback': () => (verified = false),
          'error-callback': () => {
            verified = false;
            widgetFailed = true;
          }
        });
      })
      .catch(() => (widgetFailed = true));

    return () => {
      destroyed = true;
      const turnstile = (window as TurnstileWindow).turnstile;
      if (turnstile && widgetId) turnstile.remove(widgetId);
      widgetId = undefined;
    };
  });
</script>

<div class="page bg-yslate-50 flex items-center justify-center !p-16">
  <h1 class="text-xl font-semibold">お問い合わせ</h1>
</div>

<div class="page md:w-8/12 p-4 mx-auto">
  {#if form?.sent}
    <div class="done" role="status">
      <p class="font-semibold">送信しました。</p>
      <p>お問い合わせありがとうございます。内容を確認のうえ、必要に応じてご入力のメールアドレスにご連絡します。</p>
      <p><a href="/">トップページへ戻る</a></p>
    </div>
  {:else}
    <p class="lead">
      opencoverへのご質問・ご意見・不具合のご報告は、下記のフォームからお送りください。
      よくあるご質問は<a href="/faq">FAQ</a>にまとめています。
    </p>

    <form
      method="POST"
      novalidate
      {@attach enhance(() => {
        submitting = true;
        return async ({ result, update }) => {
          await update({ reset: false });
          submitting = false;
          // Turnstile のトークンは1回しか使えないので、失敗したら取り直す
          if (result.type !== 'success') resetWidget();
        };
      })}
    >
      {#if form?.errors?.form}
        <p class="error" role="alert">{form.errors.form}</p>
      {/if}

      <div class="field">
        <label for="name">お名前</label>
        <input
          id="name"
          name="name"
          type="text"
          autocomplete="name"
          maxlength="100"
          required
          value={form?.values?.name ?? ''}
          aria-invalid={form?.errors?.name ? 'true' : undefined}
          aria-describedby={form?.errors?.name ? 'name-error' : undefined}
        />
        {#if form?.errors?.name}<p id="name-error" class="error">{form.errors.name}</p>{/if}
      </div>

      <div class="field">
        <label for="email">メールアドレス</label>
        <input
          id="email"
          name="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
          value={form?.values?.email ?? ''}
          aria-invalid={form?.errors?.email ? 'true' : undefined}
          aria-describedby={form?.errors?.email ? 'email-error' : undefined}
        />
        {#if form?.errors?.email}<p id="email-error" class="error">{form.errors.email}</p>{/if}
      </div>

      <div class="field">
        <label for="message">お問い合わせ内容</label>
        <textarea
          id="message"
          name="message"
          rows="8"
          maxlength="5000"
          required
          value={form?.values?.message ?? ''}
          aria-invalid={form?.errors?.message ? 'true' : undefined}
          aria-describedby={form?.errors?.message ? 'message-error' : undefined}
        ></textarea>
        {#if form?.errors?.message}<p id="message-error" class="error">{form.errors.message}</p>{/if}
      </div>

      <!-- ハニーポット: 人には見えない欄。bot が書き込んだら送信を捨てる -->
      <div class="hp" aria-hidden="true">
        <label for="website">Website</label>
        <input id="website" name="website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <div class="field">
        <div bind:this={widgetEl}></div>
        {#if form?.errors?.turnstile}<p class="error">{form.errors.turnstile}</p>{/if}
        {#if widgetFailed}
          <p class="error">
            確認用の部品を読み込めませんでした。広告ブロックなどの拡張機能を止めるか、ページを再読み込みしてください。
          </p>
        {/if}
      </div>

      <button type="submit" disabled={!verified || submitting}>
        {submitting ? '送信中…' : verified ? '送信する' : '確認中…'}
      </button>
    </form>
  {/if}
</div>

<OgMeta title="お問い合わせ | opencover" url="https://opencover.jp/contact" />

<style>
  .page {
    font-family: BlinkMacSystemFont, "Helvetica Neue", "Segoe UI",
      "Hiragino Kaku Gothic ProN", "Hiragino Sans", Arial, Meiryo, sans-serif;
    font-weight: 400;
    line-height: 2;
  }
  a {
    color: var(--color-amber-700);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .lead {
    margin: 2rem 0;
    color: var(--color-yslate-700);
  }
  .field {
    margin-bottom: 1.5rem;
  }
  label {
    display: block;
    font-weight: var(--font-weight-semibold);
    margin-bottom: 0.25rem;
  }
  input,
  textarea {
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--color-yslate-300);
    border-radius: 0.375rem;
    background: white;
    line-height: 1.6;
  }
  input:focus,
  textarea:focus {
    outline: 2px solid var(--color-amber-600);
    outline-offset: 1px;
  }
  [aria-invalid='true'] {
    border-color: var(--color-red-600);
  }
  .error {
    color: var(--color-red-700);
    font-size: var(--text-sm);
    margin-top: 0.25rem;
  }
  button {
    padding: 0.5rem 2rem;
    border-radius: 9999px;
    background: var(--color-yslate-800);
    color: white;
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    background: var(--color-yslate-900);
  }
  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .hp {
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  .done {
    margin: 3rem 0;
  }
  .done p + p {
    margin-top: 1rem;
  }
</style>
