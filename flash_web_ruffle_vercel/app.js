const $ = (id) => document.getElementById(id);
let activePlayer = null;
let activeObjectUrl = null;

function setStatus(id, message) { $(id).textContent = message; }

function safeHttpUrl(value) {
  try {
    const u = new URL(value);
    return (u.protocol === "https:" || u.protocol === "http:") ? u.href : null;
  } catch { return null; }
}

function xmlText(node, selector) {
  const el = node.querySelector(selector);
  return el ? el.textContent.trim() : "";
}

function renderResults(items) {
  const root = $("results");
  root.replaceChildren();
  if (!items.length) {
    root.textContent = "検索結果がありませんでした。別のキーワードを試してください。";
    return;
  }
  for (const item of items) {
    const card = document.createElement("article");
    card.className = "result";
    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.title || item.url;
    const desc = document.createElement("p");
    desc.textContent = item.description || item.url;
    const actions = document.createElement("div");
    actions.className = "result-actions";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "secondary";
    open.textContent = "検索結果ページを開く";
    open.addEventListener("click", () => window.open(item.url, "_blank", "noopener"));
    const load = document.createElement("button");
    load.type = "button";
    load.textContent = "このURLをRuffleで試す";
    // Search result pages are not necessarily SWF files; allow an explicit attempt with a clear caveat.
    load.addEventListener("click", () => {
      $("swfUrl").value = item.url;
      loadRemote(item.url);
    });
    actions.append(open, load);
    card.append(link, desc, actions);
    root.append(card);
  }
}

$("searchForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const q = $("query").value.trim();
  if (!q) return;
  setStatus("searchStatus", "Webを検索しています…");
  $("results").replaceChildren();
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "検索に失敗しました");
    renderResults(data.items || []);
    setStatus("searchStatus", `${(data.items || []).length}件の検索結果`);
  } catch (error) {
    setStatus("searchStatus", `検索エラー：${error.message}`);
  }
});

function clearPlayer(message = "プレイヤーをクリアしました。") {
  if (activePlayer) {
    try { activePlayer.remove(); } catch {}
    activePlayer = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
  $("player").replaceChildren();
  const empty = document.createElement("div");
  empty.className = "empty";
  empty.textContent = "SWFファイルを読み込むと、ここに表示されます。";
  $("player").append(empty);
  $("playerLabel").textContent = "待機中";
  setStatus("playerStatus", message);
}

async function playSwf(url, label) {
  if (!window.RufflePlayer) {
    setStatus("playerStatus", "Ruffleの読み込みに失敗しました。インターネット接続を確認してください。");
    return;
  }
  clearPlayer("Ruffleに読み込んでいます…");
  try {
    const ruffle = window.RufflePlayer.newest();
    const player = ruffle.createPlayer();
    player.style.width = "100%";
    player.style.height = "min(70vh, 650px)";
    player.style.minHeight = "360px";
    $("player").replaceChildren(player);
    activePlayer = player;
    await player.load(url);
    $("playerLabel").textContent = label || "再生中";
    setStatus("playerStatus", "読み込みを開始しました。作品によっては正常に動作しない場合があります。");
  } catch (error) {
    $("playerLabel").textContent = "読み込み失敗";
    setStatus("playerStatus", `読み込みエラー：${error.message}（SWFのURLか、配信元のCORS設定を確認してください）`);
  }
}

function loadRemote(value) {
  const url = safeHttpUrl(value);
  if (!url) {
    setStatus("playerStatus", "http:// または https:// で始まる有効なURLを入力してください。");
    return;
  }
  playSwf(url, "URLから読み込み");
}

$("loadUrl").addEventListener("click", () => loadRemote($("swfUrl").value.trim()));
$("swfUrl").addEventListener("keydown", (event) => {
  if (event.key === "Enter") loadRemote($("swfUrl").value.trim());
});

$("swfFile").addEventListener("change", (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".swf")) {
    setStatus("playerStatus", "SWFファイルを選択してください。");
    return;
  }
  if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
  activeObjectUrl = URL.createObjectURL(file);
  playSwf(activeObjectUrl, file.name);
});

$("stopPlayer").addEventListener("click", () => clearPlayer());
