<script>
  import OgMeta from '#lib/OgMeta.svelte';
</script>

<div class="page bg-yslate-50 flex items-center justify-center !p-16">
  <h1 class="text-xl font-semibold">opencover API利用規約</h1>
</div>

<div class="page md:w-8/12 p-4 mx-auto">

  <p class="lead">
    この利用規約（以下「本規約」）は、非営利プロジェクトであるopencoverプロジェクト（以下「運営者」）が提供する書籍カバー画像の配信API「opencover API」（以下「本API」）の利用条件を定めるものです。
    本APIを自らのウェブサイト、アプリケーション、制作物などに組み込んで利用する方（以下「利用者」）は、本規約に同意したうえで本APIを利用するものとします。
  </p>

  <section>
    <h3>第1条<span class="paren">（本API）</span></h3>
    <ol>
      <li>
        本APIは、書籍のIDをリクエストすると、書籍のカバー画像等を返すウェブAPIです。
      </li>
      <li>
        本規約で「スタイル」とは、書籍のレーベルやシリーズごとに、カバーの配色、文字の配置、書体などを定めたデータをいいます。
      </li>
      <li>
        本規約で「生成画像」とは、本APIが書誌情報とスタイルをもとに自動生成した書籍カバー画像をいいます。
      </li>
      <li>
        ウェブサイト（<span class="font-mono">opencover.jp</span>。以下「本サイト」）は、本APIのデモとして提供しているものであり、本規約の対象ではありません。
      </li>
    </ol>
  </section>

  <section>
    <h3>第2条<span class="paren">（利用料金）</span></h3>
    <p>本APIは、利用登録やAPIキーなしで、無料で利用できます。</p>
  </section>

  <section>
    <h3>第3条<span class="paren">（生成画像の利用）</span></h3>
    <p>
      利用者は、書籍の紹介、蔵書の管理や記録、書籍の販売促進、教育・研究など、書籍に関連する目的であれば、
      営利・非営利を問わず生成画像を利用できます。利用にあたっては、次の事項を守ってください。
    </p>
    <ol>
      <li>生成画像の一部を切り取ったり、覆い隠したり、改変したりしないこと</li>
      <li>生成画像を、出版社が提供する公式の画像や実物の装丁であると誤認させる方法で使用しないこと</li>
      <li>書籍と関係のない目的（生成画像そのものの販売、書籍の権利者や著者をおとしめる表現など）に使用しないこと</li>
    </ol>
    <p>
      出典の表記は必須ではありませんが、「画像：opencover」などと記載していただけると、プロジェクトの励みになります。
    </p>
  </section>

  <section>
    <h3>第4条<span class="paren">（第三者の権利）</span></h3>
    <ol>
      <li>装丁のデザイン、出版社やレーベルの名称・ロゴなど、生成画像のもとになった情報に関する権利は、各権利者に帰属します。</li>
      <li>運営者は、本規約によって第三者の権利を利用者に許諾するものではなく、生成画像の利用が第三者の権利を侵害しないことを保証しません。</li>
    </ol>
  </section>

  <section>
    <h3>第5条<span class="paren">（本APIへのリクエスト）</span></h3>
    <ol>
      <li>
        生成画像は改善のため予告なく更新されることがあります。
        ウェブページやアプリケーションでは、本APIのURLを直接埋め込んで利用することをおすすめします。
      </li>
      <li>本APIの代わりとして、生成画像を複製して別のサーバーから配信しないでください。</li>
      <li>
        短時間に大量のリクエストを送信する行為や、画像を網羅的に収集する目的でのアクセスはご遠慮ください。
        運営者は、本APIの運用に支障があると判断した場合、事前の通知なくアクセスを制限することがあります。
      </li>
    </ol>
  </section>

  <section>
    <h3>第6条<span class="paren">（禁止事項）</span></h3>
    <p>利用者は、本APIの利用にあたり、次の行為をしてはなりません。</p>
    <ol>
      <li>法令または公序良俗に違反する行為</li>
      <li>運営者または第三者の著作権、商標権、名誉、プライバシーその他の権利や利益を侵害する行為</li>
      <li>本APIのサーバーやネットワークに過度な負荷をかける行為、不正にアクセスする行為</li>
      <li>本APIの運営を妨げる行為</li>
      <li>第3条で定めた条件に反して生成画像を利用する行為</li>
      <li>生成画像を、機械学習（生成AIを含む）の学習データとして利用する行為</li>
      <li>その他、運営者が不適切と判断する行為</li>
    </ol>
  </section>

  <section>
    <h3>第7条<span class="paren">（APIの変更・中断・終了）</span></h3>
    <p>
      本APIはプレビュー版として提供しています。
      運営者は、事前の通知なく、エンドポイントやレスポンスの仕様を変更し、または本APIの提供を中断・終了することがあります。
      重要な変更は、可能な範囲で本サイトでお知らせします。
    </p>
  </section>

  <section>
    <h3>第8条<span class="paren">（免責）</span></h3>
    <ol>
      <li>
        運営者は、生成画像の正確性、完全性、有用性、本APIが常に利用できることについて、保証しません。
        生成画像は実物の装丁を簡易的に再現したものであり、実物と異なる場合があります。
      </li>
      <li>
        運営者は、本APIの利用または利用できなかったことにより利用者に生じた損害について、
        運営者の故意または重大な過失による場合を除き、責任を負いません。
      </li>
      <li>利用者と第三者との間で紛争が生じた場合、利用者の責任で解決するものとします。</li>
    </ol>
  </section>

  <section>
    <h3>第9条<span class="paren">（権利者の方からのお申し出）</span></h3>
    <p>
      出版社、著者その他の権利者の方で、生成画像の修正や配信の停止をご希望の場合は、
      <a href="/contact">お問い合わせフォーム</a>からご連絡ください。内容を確認のうえ、すみやかに対応します。
    </p>
  </section>

  <section>
    <h3>第10条<span class="paren">（アクセスログ）</span></h3>
    <p>
      運営者は、本APIの安定運用、不正利用の防止、改善および研究のため、リクエストに関する情報（IPアドレス、リファラー、ユーザーエージェント、日時など）を記録します。
      これらの情報は、法令に基づく場合を除き、第三者に提供しません。
      ただし、個人を特定できないよう統計的に処理した結果を、研究成果などとして公表することがあります。
    </p>
  </section>

  <section>
    <h3>第11条<span class="paren">（規約の変更）</span></h3>
    <p>
      運営者は、必要に応じて本規約を変更できるものとします。
      変更後の規約は、本ページに掲載した時点から効力を生じます。
    </p>
  </section>

  <section>
    <h3>第12条<span class="paren">（準拠法・管轄）</span></h3>
    <p>
      本規約は日本法に準拠します。本APIに関して紛争が生じた場合は、東京地方裁判所を第一審の専属的合意管轄裁判所とします。
    </p>
  </section>

  <section>
    <h3>第13条<span class="paren">（お問い合わせ）</span></h3>
    <p>
      本規約および本APIに関するお問い合わせは、運営者である東京都立大学システムデザイン学部インダストリアルアート学科 杉本達應研究室まで、<a href="/contact">お問い合わせフォーム</a>からお願いします。
    </p>
  </section>

  <p class="date">2026年12月24日 制定</p>

</div>

<OgMeta title="opencover API利用規約" url="https://opencover.jp/terms" />

<style>
  .page {
    font-family: BlinkMacSystemFont, "Helvetica Neue", "Segoe UI",
      "Hiragino Kaku Gothic ProN", "Hiragino Sans", Arial, Meiryo, sans-serif;
    font-weight: 400;
    line-height: 2;
  }
  .lead {
    margin: calc(var(--spacing) * 9) 0;
  }
  section {
    border-top: 1px solid var(--color-yslate-300);
    padding: calc(var(--spacing) * 4) 0;
  }
  h3 {
    font-size: var(--text-lg);
    font-weight: var(--font-weight-semibold);
    margin-bottom: calc(var(--spacing) * 2);
    color: var(--color-yslate-900);
  }
  h3 .paren {
    font-weight: var(--font-weight-normal);
  }
  section p,
  section li {
    color: var(--color-yslate-700);
  }
  section p + ol,
  section ol + p {
    margin-top: calc(var(--spacing) * 2);
  }
  ol {
    list-style: decimal;
    padding-left: 1.5em;
  }
  a {
    color: var(--color-amber-700);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .date {
    border-top: 1px solid var(--color-yslate-300);
    padding-top: calc(var(--spacing) * 4);
    margin-top: 0;
    text-align: right;
    color: var(--color-yslate-500);
    font-size: var(--text-sm);
  }
</style>
