const $ = id => document.getElementById(id);
let activePlayer = null;
let activeObjectUrl = null;

function setStatus(message) { $("playerStatus").textContent = message; }
function searchUrl(engine) {
  const q = $("query").value.trim();
  if (!q) { $("query").focus(); return; }
  const query = `${q} Flash SWF`;
  const url = engine === "google"
    ? `https://www.google.com/search?q=${encodeURIComponent(query)}`
    : `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
$("googleSearch").addEventListener("click", () => searchUrl("google"));
$("bingSearch").addEventListener("click", () => searchUrl("bing"));
$("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchUrl("google");
});

function clearPlayer(message = "プレイヤーをクリアしました。") {
  if (activePlayer) { try { activePlayer.remove(); } catch {} activePlayer = null; }
  if (activeObjectUrl) { URL.revokeObjectURL(activeObjectUrl); activeObjectUrl = null; }
  $("player").replaceChildren();
  const empty = document.createElement("div");
  empty.className = "empty";
  empty.textContent = "SWFファイルを読み込むと、ここに表示されます。";
  $("player").append(empty);
  $("playerLabel").textContent = "待機中";
  setStatus(message);
}

function validHttpUrl(value) {
  try {
    const u = new URL(value);
    return ["http:", "https:"].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}

async function playSwf(url, label) {
  if (!window.RufflePlayer) {
    setStatus("Ruffleの読み込みに失敗しました。インターネット接続を確認してください。");
    return;
  }
  clearPlayer("Ruffleに読み込んでいます…");
  try {
    const player = window.RufflePlayer.newest().createPlayer();
    player.style.width = "100%";
    player.style.height = "min(70vh, 650px)";
    player.style.minHeight = "360px";
    $("player").replaceChildren(player);
    activePlayer = player;
    await player.load(url);
    $("playerLabel").textContent = label;
    setStatus("読み込みを開始しました。作品によっては正常に動作しない場合があります。");
  } catch (error) {
    $("playerLabel").textContent = "読み込み失敗";
    setStatus(`読み込みエラー：${error.message}。SWFのURL、CORS設定、配信元の制限を確認してください。`);
  }
}

$("loadUrl").addEventListener("click", () => {
  const url = validHttpUrl($("swfUrl").value.trim());
  if (!url) return setStatus("http:// または https:// で始まる有効なURLを入力してください。");
  playSwf(url, "URLから読み込み");
});
$("swfUrl").addEventListener("keydown", e => {
  if (e.key === "Enter") $("loadUrl").click();
});
$("swfFile").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".swf")) return setStatus("SWFファイルを選択してください。");
  if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
  activeObjectUrl = URL.createObjectURL(file);
  playSwf(activeObjectUrl, file.name);
});
$("stopPlayer").addEventListener("click", () => clearPlayer());
