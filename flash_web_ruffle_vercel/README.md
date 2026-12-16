# Flash作品検索・Ruffleプレイヤー（Vercel版）

## Vercelへの公開

### GitHub経由（おすすめ）
1. このフォルダーの中身をGitHubリポジトリにアップロードします。
2. Vercelにログインし、`Add New` → `Project` を選択します。
3. 対象のGitHubリポジトリをImportします。
4. Framework Presetは `Other`、Build Commandは空欄、Output Directoryは `.`（または空欄）にします。
5. Deployを押します。

## ローカル確認
Node.js 18以降で、フォルダー内から以下を実行します。

```bash
npx vercel dev
```

表示されたローカルURLを開きます。

## 機能と制限
- `/api/search` がVercel FunctionsとしてBing RSS検索を実行します。
- フロントエンドは静的ファイルとして配信します。
- Ruffle本体はunpkg CDNから読み込みます。
- 検索結果はWebページであり、SWFファイルそのものとは限りません。
- 外部サイトのSWFはCORS、ホットリンク制限、認証などにより再生できない場合があります。
- ローカルファイル選択によるSWF再生は、利用者のブラウザ内で処理されます。
- RuffleですべてのFlash作品が完全に動作するわけではありません。
- 権利者の許可がある作品、または利用が認められた作品を使用してください。
