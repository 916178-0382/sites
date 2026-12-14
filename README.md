# GitHub Pages版 Flash作品検索・Ruffleプレイヤー

この版はHTML/CSS/JavaScriptだけで動作します。Node.js、Vercel、サーバー、ビルド工程は不要です。

## GitHub Pagesで公開

1. GitHubで新しいリポジトリを作成します。
2. `index.html`、`style.css`、`app.js`、`README.md` をリポジトリ直下にアップロードします。
3. リポジトリの **Settings → Pages** を開きます。
4. **Build and deployment** の Source を `Deploy from a branch` にします。
5. Branch を `main`、フォルダーを `/ (root)` にして Save。
6. 数分後、表示される `https://ユーザー名.github.io/リポジトリ名/` で公開されます。

## 検索についての重要な制限

GitHub Pagesは静的ホスティングです。サーバー側の検索APIを動かせないため、この版は検索語をGoogleまたはBingに渡し、検索結果を別タブで表示します。検索結果をこのページ内に自動取得して一覧化する機能はありません。検索エンジンの結果を埋め込むためのスクレイピングも行いません。

## 再生について

- 検索結果からSWFファイルの直接URLを見つけ、入力欄に貼り付けます。
- またはPC内のSWFファイルを選択します。
- 外部SWF URLは配信元のCORS・ホットリンク制限などで再生できないことがあります。
- RuffleはすべてのFlash作品の完全な互換性を保証しません。
- Ruffle本体はunpkg CDNから読み込むため、インターネット接続が必要です。
- 権利者の許可がある作品、または利用が認められた作品を使用してください。
