interface BookUrlActions {
	/** 本の URL にする。`replace` でなければ履歴を 1 つ積む。 */
	show: (isbn: string, replace: boolean) => Promise<unknown>;
	/** 履歴を 1 つ戻す。戻り終えたら `popped()` を呼んでもらう。 */
	back: () => void;
	/** 本の詳細を閉じる(ブラウザの「戻る」で戻ったとき)。 */
	close: () => void;
	/** 書架の URL に戻った。 */
	idle: () => void;
}

/**
 * 書架で開いている本の詳細と、アドレスバー・履歴を対応させる。
 * 開くと履歴を 1 つ積み、前後の本へ移ると置き換え、閉じると戻す。
 *
 * 履歴の操作はどれも非同期なので、1 つずつ順に済ませる。終わる前に次の本を開いたり閉じたりしても、
 * 履歴を積みすぎたり、書架より前のページまで戻ったりしない。
 */
export class BookUrl {
	#actions: BookUrlActions;
	/** 詳細を開いている本 */
	#wanted: string | null = null;
	/** アドレスバーに出ている本 */
	#shown: string | null = null;
	#running = false;
	#onPopped: (() => void) | null = null;

	constructor(actions: BookUrlActions) {
		this.#actions = actions;
	}

	/** アドレスバーが本の URL か、その前後の切り替え中か。 */
	get active(): boolean {
		return this.#running || this.#shown !== null;
	}

	/** 詳細を開いている本が変わった(閉じたら null)。 */
	set(isbn: string | null) {
		this.#wanted = isbn;
		if (!this.#running) void this.#sync();
	}

	/** 履歴を戻って書架の URL になった。 */
	popped() {
		if (this.#onPopped) {
			this.#onPopped();
		} else if (this.#shown !== null) {
			this.#shown = null;
			this.#wanted = null;
			this.#actions.close();
			this.#actions.idle();
		}
	}

	async #sync() {
		if (this.#wanted === this.#shown) return;
		this.#running = true;
		while (this.#wanted !== this.#shown) {
			const isbn = this.#wanted;
			if (isbn !== null) {
				await this.#actions.show(isbn, this.#shown !== null);
			} else {
				await new Promise<void>((resolve) => {
					this.#onPopped = resolve;
					this.#actions.back();
				});
				this.#onPopped = null;
			}
			this.#shown = isbn;
		}
		this.#running = false;
		if (this.#shown === null) this.#actions.idle();
	}
}
