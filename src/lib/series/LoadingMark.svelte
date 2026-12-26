<!-- favicon (static/favicon.svg) の本を、読み込み中のマークとして動かす。輪郭が描かれ、面に
     色がつき、消えて繰り返す。<img> では中を動かせないのでインラインにしている。favicon を
     変えたらここも合わせること。飾りなので、状態の文言は呼び出し側 (ShelfEmbed) が出す。 -->
<svg class="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
	<g class="faces">
		<path d="M9 1L5 3L14 8.5C14 8.5 15.5 8.5 16.5 8C17.5 7.5 18 6.5 18 6.5L9 1Z" fill="#E6E6E6" />
		<path
			d="M5 17V3L14 8.5C14 8.5 15.5 8.5 16.5 8C17.5 7.5 18 6.5 18 6.5V20.5C18 20.5 17.5 21.5 16.5 22C15.5 22.5 14 22.5 14 22.5L5 17Z"
			fill="#333333"
		/>
		<path d="M14 8.5L5 3V17L14 22.5V8.5Z" fill="#666666" />
	</g>
	<g class="lines" stroke="black" stroke-linecap="round" stroke-linejoin="round">
		<path
			pathLength="1"
			d="M5 3V17L14 22.5C14 22.5 15.5 22.5 16.5 22C17.5 21.5 18 20.5 18 20.5V6.5L9 1L5 3Z"
		/>
		<path pathLength="1" d="M5 3L14 8.5C14 8.5 15.5 8.5 16.5 8C17.5 7.5 18 6.5 18 6.5" />
	</g>
</svg>

<style>
	.mark {
		width: 3rem;
		height: 3rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.mark {
			animation: mark-fade 2s linear infinite;
		}

		.lines path {
			stroke-dasharray: 1;
			animation: mark-draw 2s ease-in-out infinite;
		}

		.faces {
			animation: mark-fill 2s ease-out infinite;
		}
	}

	/* 動きを減らす設定では、ゆっくり明滅するだけにする */
	@media (prefers-reduced-motion: reduce) {
		.mark {
			animation: mark-pulse 2.4s ease-in-out infinite alternate;
		}
	}

	@keyframes mark-fade {
		0%,
		100% {
			opacity: 0;
		}
		5%,
		85% {
			opacity: 1;
		}
	}

	@keyframes mark-draw {
		0% {
			stroke-dashoffset: 1;
		}
		45%,
		100% {
			stroke-dashoffset: 0;
		}
	}

	@keyframes mark-fill {
		0%,
		35% {
			opacity: 0;
		}
		60%,
		100% {
			opacity: 1;
		}
	}

	@keyframes mark-pulse {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.4;
		}
	}
</style>
