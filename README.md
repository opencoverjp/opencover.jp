# opencover.jp

Website for opencover.jp

## セットアップ

`@opencoverjp/honbaco-ui`（非公開）を GitHub Packages から取得するため、`read:packages` 権限のあるトークンが必要です。
プロジェクトの `.npmrc` に書いたトークンは pnpm が読まないので、ユーザー単位で設定します。

```sh
pnpm config set "//npm.pkg.github.com/:_authToken" <PAT>
pnpm install
pnpm dev
```
