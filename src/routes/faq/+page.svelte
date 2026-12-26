<script>
  import OgMeta from '#lib/OgMeta.svelte';
</script>

<div class="page bg-yslate-50 flex items-center justify-center !p-16">
  <h1 class="text-xl font-semibold">よくある質問</h1>
</div>

<div class="page md:w-8/12 p-4 mx-auto">

  <div class="faq">
    <details>
      <summary>無料で利用できますか？</summary>
      <p>
        はい。利用登録やAPIキーなしで、無料で利用できます。
      </p>
    </details>

    <details>
      <summary>商用利用できますか？</summary>
      <p>
        はい。opencoverが生成した画像は、書籍の紹介や販売促進など書籍に関連する目的であれば、商用・非商用を問わずお使いいただけます。
        条件は<a href="/terms">API利用規約</a>をご確認ください。
        出典の表記は必須ではありませんが、「画像：opencover」などと記載していただけると、プロジェクトの励みになります。
      </p>
    </details>

    <details>
      <summary>画像を生成AIなどの学習に使えますか？</summary>
      <p>
        いいえ。opencoverが生成した画像を、機械学習（生成AIを含む）の学習データとして利用することは、<a href="/terms">API利用規約</a>で禁止しています。
      </p>
    </details>

    <details>
      <summary>どの書籍に対応していますか？</summary>
      <p>
        主要な新書や文庫などに対応しています。シリーズの一覧は<a href="/series">対応シリーズ</a>をご覧ください。
        その他の書籍にも順次対応していきます。詳しくは<a href="/how-to-use">使いかた</a>をご覧ください。
      </p>
    </details>

    <details>
      <summary>対応していない書籍をリクエストするとどうなりますか？</summary>
      <p>
        汎用のスタイルで生成した背表紙画像を返します。実物の装丁とは異なります。
      </p>
    </details>

    <details>
      <summary>10桁のISBNでも使えますか？</summary>
      <p>
        はい、使えます。ただし、10桁のISBNでリクエストすると13桁のISBNのURLにリダイレクトするため、13桁のISBNで指定することをおすすめします。
      </p>
    </details>

    <details>
      <summary>ISBNを入力するのが面倒です。キーワード検索できませんか？</summary>
      <p>
        opencoverにはすべての本を検索する機能はありませんが、<a href="/series">対応シリーズ</a>の本棚では、シリーズ内の本をキーワードで検索できます。
        キーワードで本を検索できるサービス「<a href="https://honbaco.com/" target="_blank" rel="noopener">honbaco</a>」を公開予定です。
      </p>
    </details>

    <details>
      <summary>カバー画像の下部に「すかし」がありますか？</summary>
      <p>
        はい。opencoverが自動生成した画像であることを示すため、画像の下部に「OC」というマークを付けています。
        このマークを切り取ったり、覆い隠したり、消したりしないでください（<a href="/terms">API利用規約</a>）。
      </p>
    </details>

    <details>
      <summary>拡張子の<span class="font-mono">.webp</span>とは何ですか？</summary>
      <p>
        WebP（ウェッピー）は、JPEGやPNGと同じ画質でもファイルサイズを小さくできる画像フォーマットです。主要なブラウザで表示できます。
      </p>
    </details>

    <details>
      <summary>他の解像度や画像フォーマットはありませんか？</summary>
      <p>
        現在は、WebP形式の画像を提供しています。
        開発リソースが限られているため、他の解像度や画像フォーマットには対応していません。
      </p>
    </details>

    <details>
      <summary>画像が表示されるまでに時間がかかるのはなぜですか？</summary>
      <p>
        その書籍の画像が初めてリクエストされたときは、画像の生成に数秒かかります。
        2回目以降は速く表示されます。
      </p>
    </details>

    <details>
      <summary>背表紙画像がおかしいものがあるのはなぜですか？</summary>
      <p>
        タイトルや著者名が長い場合などに文字が切れたり重なったりする問題があることを認識しており、順次対応しています。
        未対応の書籍は汎用のスタイルで生成するため、実物と異なったり、レイアウトが崩れたりすることがあります。
        また、出版時期によって同じシリーズであっても装丁がリニューアルされている場合は対応できていません。
      </p>
    </details>

    <details>
      <summary>このサイトの本棚表示で、表紙と背表紙の位置関係がまちがっていませんか？</summary>
      <p>
        縦書きの本を想定して、背表紙の左側に表紙を配置しています。
        本の書字方向の情報を追加できれば、この問題を解決できるかもしれません。
      </p>
    </details>

    <details>
      <summary>開発に協力できますか？　プロジェクトを支援できますか？</summary>
      <p>
        ありがとうございます。
        スタイルの作成は、どなたでもご参加いただけるようにする予定です。
        サービスの維持に費用がかかっていますので、ご寄付も受け付ける予定です。
        ご協力いただける方は、ぜひ<a href="/contact">お問い合わせ</a>ください。
      </p>
    </details>
  </div>
</div>

<OgMeta title="よくある質問 | opencover" url="https://opencover.jp/faq" />

<style>
  .page {
    font-family: BlinkMacSystemFont, "Helvetica Neue", "Segoe UI",
      "Hiragino Kaku Gothic ProN", "Hiragino Sans", Arial, Meiryo, sans-serif;
    font-weight: 400;
    line-height: 2;
  }
  .faq {
    border-top: 1px solid var(--color-yslate-300);
  }
  details {
    border-bottom: 1px solid var(--color-yslate-300);
    padding: 18px 4px;
  }
  summary {
    cursor: pointer;
    font-size: var(--text-lg);
    font-weight: var(--font-weight-bold);
    line-height: 2;
  }
  summary:hover {
    color: var(--color-amber-700);
  }
  details p {
    margin: 10px 0 0;
    color: var(--color-yslate-600);
    line-height: 2;
  }
  details a {
    color: var(--color-amber-700);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
</style>
