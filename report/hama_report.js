/* HAMA EA REPORT（成績表）の見た目と計算。EA が書いた成績の数字（window.HAMA_DATA）を、このページの中だけで使います。
   数字はどこにも送りません。tools/build_report_web.py で HAMA_report_full.txt から作ります（このファイルは直接直さない） */
(function () {
"use strict";
if (window.HAMA_VIEW) return; window.HAMA_VIEW = 1;
document.head.insertAdjacentHTML("beforeend", "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Noto+Sans+JP:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap\">\n<style>\n/* 説明書と同じ「黒 × ゴールド」。プラス = 緑 / マイナス = 赤 / 買い = 青 / 売り = 赤 */\n:root{\n  --bg:#000000; --surface:#101217; --surface2:#171a21; --ink:#f3f3f1; --muted:#a9aeb9; --line:#2a2e37;\n  --gold:#d9b54a; --long:#5b93ff; --short:#ff6b66; --plus:#3fcf8e; --minus:#ff6b66;\n  --f-display:\"Zen Kaku Gothic New\",\"Hiragino Sans\",\"Yu Gothic\",sans-serif;\n  --f-body:\"Noto Sans JP\",\"Hiragino Sans\",\"Yu Gothic\",Meiryo,sans-serif;\n  --f-mono:\"JetBrains Mono\",ui-monospace,Consolas,monospace;\n  color-scheme:dark;\n}\n*{box-sizing:border-box}\nhtml,body{margin:0}\nbody{background:var(--bg);color:var(--ink);font-family:var(--f-body);font-size:15px;line-height:1.6;padding:0 max(16px,env(safe-area-inset-left,0px)) 64px}\n.wrap{max-width:1100px;margin:0 auto}\nh1,h2{font-family:var(--f-display);margin:0;line-height:1.3}\n.num{font-family:var(--f-mono);font-variant-numeric:tabular-nums}\n.plus{color:var(--plus)} .minus{color:var(--minus)} .zero{color:var(--muted)}\n.long{color:var(--long)} .short{color:var(--short)}\n\nheader.top{padding:44px 0 26px;border-bottom:1px solid var(--gold);margin-bottom:22px}\n.brand{display:flex;align-items:center;gap:10px;font-family:var(--f-mono);font-size:12px;letter-spacing:.12em;color:var(--muted);text-transform:uppercase}\n.brand i{display:block;width:4px;height:22px;background:var(--gold)}\nh1{font-size:clamp(30px,5vw,52px);font-weight:900;margin-top:12px;letter-spacing:.01em}\nh1 span{color:var(--gold)}\n.meta{color:var(--muted);font-size:13px;margin-top:10px}\n\n.controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:18px}\n.ea{display:flex;flex-wrap:wrap;gap:6px}\n.ea button{font:inherit;font-size:13px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:6px 14px;cursor:pointer}\n.ea button.rename{background:transparent;border-style:dashed;color:var(--muted,#a9aeb9)}\n.ea button[aria-pressed=\"true\"]{background:var(--gold);border-color:var(--gold);color:#111;font-weight:700}\n.month{display:flex;align-items:center;gap:8px}\n.month button{font:inherit;font-size:18px;line-height:1;width:36px;height:36px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}\n.month button:disabled{opacity:.3;cursor:default}\n.month b{font-family:var(--f-display);font-size:22px;min-width:7.5em;text-align:center}\n\n.cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:18px}\n.card{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 14px}\n.card .k{font-size:12px;color:var(--muted)}\n.card .v{font-family:var(--f-mono);font-size:20px;font-weight:600;margin-top:2px;white-space:nowrap}\n.card.main{border-color:var(--gold)}\n.card.main .v{font-size:24px}\n@media (max-width:900px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media (max-width:520px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}\n\n.panel{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:22px}\n.startnote{font-size:13px;color:var(--muted);margin:-6px 0 18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}\n.startnote button{font:inherit;font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}\n.vtabs{margin:0}\n.ycal{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}\n.ycal .day{min-height:96px}\n.ycal .day .d{font-size:14px;color:var(--ink);font-weight:700}\n@media (max-width:640px){.ycal{grid-template-columns:repeat(3,minmax(0,1fr))}}\n.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}\n.cal .wd{font-size:12px;color:var(--muted);text-align:center;padding:2px 0 4px}\n.cal .wd.sun{color:var(--short)} .cal .wd.sat{color:#5b93ff}\n.day{min-height:92px;border-radius:8px;background:var(--surface2);border:1px solid transparent;padding:6px 8px;display:flex;flex-direction:column;gap:2px;cursor:pointer;position:relative}\n.day.empty{background:transparent;cursor:default}\n.day .d{font-size:12px;color:var(--muted)}\n.day .p{font-family:var(--f-mono);font-size:15px;font-weight:600;margin-top:auto}\n.day .s{font-size:11px;color:var(--muted);font-family:var(--f-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}\n.day .p{white-space:nowrap}\n.day.today{border-color:var(--gold)}\n.day.sel{outline:2px solid var(--ink)}\n@media (max-width:640px){.day{min-height:64px;padding:4px 5px}.day .p{font-size:12px}.day .s{display:none}}\n\nh2{font-size:18px;margin:6px 0 10px;display:flex;align-items:baseline;gap:10px}\nh2 small{font-family:var(--f-body);font-size:12px;color:var(--muted);font-weight:400}\n.tbl{overflow-x:auto}\ntable{border-collapse:collapse;width:100%;min-width:640px;font-size:14px}\nth,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}\nth{font-family:var(--f-display);font-weight:700;color:var(--muted);font-size:12px;background:var(--surface2);position:sticky;top:0}\nth:first-child,td:first-child{text-align:left}\ntd{font-family:var(--f-mono);font-variant-numeric:tabular-nums}\ntd:first-child{font-family:var(--f-body)}\ntr.sel td{background:#2a2410;background:color-mix(in srgb,var(--gold) 16%,transparent)}\ntr.click{cursor:pointer}\ntr.click:hover td{background:var(--surface2)}\ntfoot td{font-weight:700;border-top:2px solid var(--line);border-bottom:none}\n.note{color:var(--muted);font-size:12px;line-height:1.8;margin-top:8px}\n.empty-msg{color:var(--muted);text-align:center;padding:28px 0}\n\n/* 口座残高のまとめ・EA と銘柄の選択・損益の推移グラフ */\n.summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px}\n.summary .card .v{font-size:22px}\n.summary .card.bal{border-color:var(--gold)}\n.summary .card.bal .v{font-size:28px;color:var(--gold)}\n.summary .card .s2{font-size:12px;color:var(--muted);margin-top:2px}\n@media (max-width:760px){.summary{grid-template-columns:1fr}}\n.sel-row{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}\n.sel-k{font-size:12px;color:var(--muted);min-width:2.5em}\n.chart{padding:10px 12px 8px}\n.chart svg{display:block;width:100%;height:240px}\n.chart-tabs{display:flex;gap:6px;margin-bottom:6px}\n.chart-tabs button{font:inherit;font-size:12px;color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:999px;padding:3px 12px;cursor:pointer}\n.chart-tabs button[aria-pressed=\"true\"]{color:#111;background:var(--gold);border-color:var(--gold);font-weight:700}\n.cbox{position:relative;touch-action:pan-y}\n.cy{position:absolute;inset:0;pointer-events:none;font-family:var(--f-mono);font-size:11px}\n.cy span{position:absolute;left:4px;transform:translateY(-50%);color:var(--muted);background:rgba(10,11,13,.75);padding:0 4px;border-radius:3px}\n.cy span.last{left:auto;right:4px;color:var(--gold);font-weight:700;font-size:12px}\n.cy i{position:absolute;top:0;bottom:0;width:1px;background:var(--gold);opacity:.6}\n.cy b{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--gold);border:2px solid #0b0c0e}\n.ctip{position:absolute;top:6px;pointer-events:none;background:#16181c;border:1px solid var(--gold);border-radius:6px;padding:6px 9px;font-size:12px;font-family:var(--f-mono);white-space:nowrap;z-index:2}\n.ctip div{line-height:1.5}\ntr.pc td{background:rgba(255,255,255,.015);background:color-mix(in srgb,var(--c) var(--t,7%),transparent)}\ntr.pc td:first-child{box-shadow:inset 4px 0 0 var(--c)}\ntd.pea{text-align:left;font-family:var(--f-body);color:var(--c);font-weight:700;white-space:nowrap}\ntd.pea i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:middle}\n/* 損益の列（2 列目）に帯（12-10 なおちゃん「一番見るところは損益」）。日ごと・ポジションごと・週・月・直近・期間 */\n:is(#recent,#periods,#daily,#positions,#weekly,#monthly) :is(td,th):nth-child(2):not([colspan]){background:rgba(255,255,255,.06);font-weight:700;font-size:14px;border-left:1px solid rgba(255,255,255,.08);border-right:1px solid rgba(255,255,255,.08)}\n:is(#recent,#periods,#daily,#positions,#weekly,#monthly) th:nth-child(2):not([colspan]){color:var(--gold)}\n/* 縦にスクロールしても損益が同じ位置に来るよう、日ごと・ポジションごと・週・月の 1・2 列目の幅をそろえる（12-10 なおちゃん） */\n:is(#daily,#positions,#weekly,#monthly) :is(td,th):first-child:not([colspan]){width:150px;min-width:150px;max-width:150px;white-space:nowrap;text-align:left}\n:is(#daily,#positions,#weekly,#monthly) :is(td,th):nth-child(2):not([colspan]){width:130px;min-width:130px;max-width:130px}\n.chart-x{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);font-family:var(--f-mono);margin-top:2px}\n@media (max-width:640px){.chart svg{height:180px}}\n\n/* ヘッダー（金のイラストは外した） */\nheader.top{position:relative;display:block;overflow:hidden}\n.hd-text{position:relative;z-index:1}\n.ingot{position:absolute;right:-24px;top:50%;transform:translateY(-46%);width:min(660px,64vw);height:auto;opacity:.6;pointer-events:none;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 38%);mask-image:linear-gradient(to right,transparent 0,#000 38%)}\n@media (max-width:600px){.ingot{width:440px;right:-140px;opacity:.32}}\n\n/* HAMA ロゴ */\n.brand{gap:12px}\n.brand .logo{width:46px;height:46px;flex:0 0 auto}\n.brand .wm{font-family:var(--f-display);font-weight:900;font-size:22px;letter-spacing:.22em;color:var(--gold);text-transform:none}\n.brand .bsep{width:1px;height:22px;background:var(--line)}\n/* レポートはヘッダーが低いので小さめに */\nheader.top{padding-bottom:32px}\n.ingot{width:min(450px,46vw);transform:translateY(-50%)}\n@media (max-width:600px){.ingot{width:340px;right:-110px}}\n\n/* 12-10 スマホの成績表と同じ「直近 1 週間」「期間のまとめ」と、ポジションごとの一覧 */\n.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:8px}\n.two>div{min-width:0}\n@media (max-width:900px){.two{grid-template-columns:1fr}}\n.two table{min-width:0}\n.two td,.two th{padding:7px 8px}\ntr.nil td{color:var(--muted)}\ntr.nil td:not(:first-child){text-align:center}\ntr.sun td:first-child{color:var(--short)} tr.sat td:first-child{color:#5b93ff}\ntbody tr.sum td{font-weight:700;border-top:2px solid var(--line)}\n.pos-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n.pos-bar button{font:inherit;font-size:12px;color:var(--ink);background:var(--surface2);border:1px solid var(--line);border-radius:999px;padding:3px 12px;cursor:pointer}\n#positions td.dir{font-family:var(--f-body);font-weight:700}\n</style>\n");
document.body.innerHTML = "\n<div class=\"wrap\">\n<header class=\"top\">\n  <div class=\"hd-text\">\n  <div class=\"brand\"><svg class=\"logo\" viewBox=\"0 0 64 64\" role=\"img\" aria-label=\"HAMA ロゴ\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"hl-g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#e2b84d\"/><stop offset=\"1\" stop-color=\"#9c6b14\"/>\n    </linearGradient>\n  </defs>\n  <!-- 六角形のエンブレム -->\n  <polygon points=\"32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5\" fill=\"#0d0f14\" stroke=\"url(#hl-g)\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n  <polygon points=\"32,9 52,20.5 52,43.5 32,55 12,43.5 12,20.5\" fill=\"none\" stroke=\"#d9b54a\" stroke-opacity=\".25\" stroke-width=\"1\"/>\n  <!-- H の縦棒（インゴットのような金の柱） -->\n  <rect x=\"19\" y=\"18\" width=\"6.5\" height=\"28\" rx=\"1.5\" fill=\"url(#hl-g)\"/>\n  <rect x=\"38.5\" y=\"18\" width=\"6.5\" height=\"28\" rx=\"1.5\" fill=\"url(#hl-g)\"/>\n  <!-- H の横棒 = 上向きのトレンドライン -->\n  <polyline points=\"17,38 25,33 31,35.5 40,27 47,23\" fill=\"none\" stroke=\"#fff6cf\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n  <polygon points=\"49.5,21 42.5,21.8 46.8,27.2\" fill=\"#fff6cf\"/>\n</svg><span class=\"wm\">HAMA</span><span class=\"bsep\"></span>MT5 Expert Advisor · 成績レポート</div>\n  <h1>HAMA <span>EA</span> REPORT</h1>\n  <div class=\"meta\" id=\"meta\"></div>\n  </div>\n\n</header>\n\n<div class=\"summary\" id=\"summary\"></div>\n<p class=\"startnote\" id=\"startnote\" hidden></p>\n\n<div class=\"sel-row\"><span class=\"sel-k\">EA</span><div class=\"ea\" id=\"ea\" role=\"group\" aria-label=\"EA を選ぶ\"></div></div>\n<div class=\"sel-row\" id=\"symrow\"><span class=\"sel-k\">銘柄</span><div class=\"ea\" id=\"sym\" role=\"group\" aria-label=\"銘柄を選ぶ\"></div></div>\n\n<div class=\"two\">\n  <div><h2>直近 1 週間 <small>新しい日が上</small></h2><div class=\"panel tbl\"><table id=\"recent\"></table></div></div>\n  <div><h2>期間のまとめ <small>週は月曜から</small></h2><div class=\"panel tbl\"><table id=\"periods\"></table><p class=\"note\" id=\"pextra\"></p></div></div>\n</div>\n\n<div id=\"abbox\" hidden>\n<h2>A・B のくらべ <small>A と B を並べて見る（週は月曜から）</small></h2>\n<div class=\"panel tbl\"><table id=\"abtbl\"></table></div>\n</div>\n\n<h2>損益の推移 <small id=\"cnote\"></small></h2>\n<div class=\"panel chart\"><div class=\"chart-tabs\" id=\"ctabs\"></div><div class=\"cbox\" id=\"cbox\"><svg id=\"chart\" viewBox=\"0 0 1000 260\" preserveAspectRatio=\"none\" aria-label=\"損益の推移\"></svg><div class=\"cy\" id=\"cy\"></div><div class=\"ctip\" id=\"ctip\" hidden></div></div><div class=\"chart-x\" id=\"cx\"></div></div>\n\n<div class=\"controls\">\n  <div class=\"chart-tabs vtabs\" id=\"vtabs\"></div>\n  <div class=\"month\">\n    <button id=\"prev\" aria-label=\"前へ\">‹</button>\n    <b id=\"mlabel\"></b>\n    <button id=\"next\" aria-label=\"次へ\">›</button>\n  </div>\n</div>\n\n<div class=\"cards\" id=\"cards\"></div>\n\n<div class=\"panel\"><div class=\"cal\" id=\"cal\"></div></div>\n\n<h2 id=\"dhead\">日ごとの一覧 <small id=\"dnote\"></small></h2>\n<div class=\"panel tbl\"><table id=\"daily\"></table></div>\n\n<h2 class=\"pos-bar\">ポジションごとの一覧 <small id=\"pnote\"></small><button id=\"pall\" hidden>月全体にもどす</button><button id=\"pwhole\">全期間を見る</button></h2>\n<div class=\"panel tbl\"><table id=\"positions\"></table></div>\n\n<h2>週ごとの一覧 <small>月曜から日曜・新しい週が上・クリックでその月へ</small></h2>\n<div class=\"panel tbl\" style=\"max-height:520px;overflow-y:auto\"><table id=\"weekly\"></table></div>\n\n<h2>月ごとの一覧 <small>クリックでその月へ</small></h2>\n<div class=\"panel tbl\"><table id=\"monthly\"></table></div>\n\n<p class=\"note\" id=\"foot\"></p>\n</div>\n\n";

const DATA = window.HAMA_DATA || null;
// 見本（EA から開いたときは上の DATA が入る）
const D = DATA || {generated:"(見本)", currency:"JPY", tz:"サーバー時間", eas:[{key:"all",name:"すべて"}], days:{all:[]}, balance:[]};

const yen = D.currency === "JPY";
// 円以外は通貨の記号を前に（12-10 なおちゃん「ドルは $ をつけて」）: +$1,234.56。記号のない通貨は後ろに「 EUR」のようにコード
const CUR_SYM = {USD: "$", EUR: "€", GBP: "£", AUD: "A$", CAD: "C$", NZD: "NZ$", CHF: "CHF ", SGD: "S$", HKD: "HK$"};
const CUR_PRE = yen ? "" : (CUR_SYM[D.currency] || ""), CUR_SUF = yen || CUR_SYM[D.currency] ? "" : " " + (D.currency || "");
function fmt(v, sign = true) {
  if (v === null || v === undefined) return "−";
  const a = Math.abs(v), s = a.toLocaleString("ja-JP", {minimumFractionDigits: yen ? 0 : 2, maximumFractionDigits: yen ? 0 : 2});   // ドルは $17.80 のように小数 2 けたそろえ
  return (sign ? (v > 0 ? "+" : v < 0 ? "−" : "") : (v < 0 ? "−" : "")) + CUR_PRE + s + (yen ? "円" : CUR_SUF);
}
function cls(v) { return v === null || v === undefined || Math.abs(v) < 0.5 ? "zero" : v > 0 ? "plus" : "minus"; }
const WD = ["日","月","火","水","木","金","土"];
const pad = n => String(n).padStart(2, "0");

// 開いたときはこの EA（レポートを作った EA。defaultKey）だけを表示（上のボタンで他の EA や「すべて」に切り替え）
// EA は名前で選ぶ。名前はこのページで変えられ（ブラウザが覚える）、同じ名前の EA はまとめて集計する
const NAMES_KEY = "hama_ea_names";
let custom = {};
try { custom = JSON.parse(localStorage.getItem(NAMES_KEY) || "{}") || {}; } catch (e) { custom = {}; }
// ほかの EA が作った成績表では、HAMA の仲間が「NMT-A」「HSG」のような記号の名前になるので、わかる名前に直す（12-10 なおちゃん）
// まずマジックナンバー（ふつうの設定）、ちがうときは注文のしるし（コメント）から
const HAMA_MAGIC = {250127: "HAMA TREND", 250131: "HAMA TREND JP", 250128: "HAMA MADOUME", 250138: "HAMA MADOUME JP",
  260101: "HAMA NAMITORE A", 260102: "HAMA NAMITORE B", 260501: "HAMA NAGI A", 260502: "HAMA NAGI B", 260521: "HAMA NAGI A", 260522: "HAMA NAGI B"};
const HAMA_TAG = [[/^GTG/i, "HAMA TREND"], [/^HSG/i, "HAMA MADOUME"], [/^NMT[-_ ]?A/i, "HAMA NAMITORE A"], [/^NMT[-_ ]?B/i, "HAMA NAMITORE B"], [/^NMT/i, "HAMA NAMITORE"],
  [/^NAGI\S*[-_ ]?A/i, "HAMA NAGI A"], [/^NAGI\S*[-_ ]?B/i, "HAMA NAGI B"], [/^NAGI/i, "HAMA NAGI"]];
function niceName(e) {
  const n = e.name || "";
  if (e.sum || e.key === "all" || /^HAMA/i.test(n) || n === "手動") return n;
  const mg = Number(String(e.key).replace(/^m/, ""));
  if (HAMA_MAGIC[mg]) return HAMA_MAGIC[mg];
  const hit = HAMA_TAG.find(([re]) => re.test(n));
  return hit ? hit[1] : n;
}
const nameOf = e => (custom[e.key] || niceName(e) || "").trim() || e.name;
function groups() {   // [{name, keys:[...], me, sum}]  sum = ほかの EA の合計の枠（NAMITORE の A+B など。EA 合計には入れない）
  const out = [];
  for (const e of D.eas) {
    if (e.key === "all") continue;
    const n = nameOf(e);
    let g = out.find(x => x.name === n);
    if (!g) { g = {name: n, keys: [], me: false, sum: false}; out.push(g); }
    g.keys.push(e.key); if (e.me) g.me = true; if (e.sum) g.sum = true;
  }
  return out;
}
let ea = "all";
{ const g = groups().find(x => x.keys.includes(D.defaultKey)); if (g) ea = g.name; }
let rows = {}, months = [], mi = 0, selDay = null;
// 月 / 年 の切りかえ（12-10 なおちゃん「年間や月を → で別ページ表示」）: vmode "m" = 月、"y" = 年（years[yi]）
let vmode = "m", years = [], yi = 0;
// HAMA の EA がはじめて取引した日（12-10 なおちゃん「前使ってた口座履歴も全部裁量でのる」）。それより前の取引は、ふだんは出さない
const START = (() => {
  let s = null;
  for (const e of (D.eas || [])) {
    if (e.sum || e.key === "all" || !/^HAMA/i.test(e.name || "")) continue;
    for (const r of (D.days[e.key] || [])) if ((r[4] || Math.abs(r[1]) > 0.5) && (s === null || r[0] < s)) s = r[0];
  }
  return s;
})();
const HAS_OLD = !!START && (D.days.all || []).some(r => r[0] < START && (r[4] || Math.abs(r[1]) > 0.5));
let showOld = false;
const dayOk = d => showOld || !HAS_OLD || d >= START;
// 銘柄（EA から "symbols" と "キー@銘柄" のデータが来たときだけ選べる）と、グラフの表示（損益の累計 / 口座残高）
const SYMS = D.symbols || [];
let sym = "all", cmode = "pl";
const MANUAL = "手動";
const EA_ALL = "__ea";   // EA 合計（手動以外のすべての EA）
const labelOf = n => n === "all" ? "すべて" : n === EA_ALL ? "EA 合計" : n === MANUAL ? "手動（裁量）" : n;
function keysOf(sel) {
  const sfx = sym === "all" ? "" : "@" + sym;
  if (sel === "all") return [sym === "all" ? "all" : "all@" + sym];
  if (sel === EA_ALL) return groups().filter(g => g.name !== MANUAL && !g.sum).flatMap(g => g.keys).map(k => k + sfx);
  return ((groups().find(g => g.name === sel) || {keys: []}).keys).map(k => k + sfx);
}

// ポジションごとのデータ（12-10 から。古い版の EA は出さない）: [マジック, 銘柄, 建てた時刻, 決済した時刻, 向き, ロット, 建値, 決済値, 損益]
// 時刻はサーバー時間の秒。A+B 合計の枠（sum）は sumMags のマジックをまとめる
const POS = Array.isArray(D.pos) ? D.pos : null;
const SUM_KEYS = new Set((D.eas || []).filter(e => e.sum).map(e => e.key));
const SUM_MAGS = (D.sumMags || []).map(Number);
const keyHasMagic = (k, mg) => k === "m" + mg || k === String(mg) || (SUM_KEYS.has(k) && SUM_MAGS.includes(mg));
const dayOf = t => new Date(t * 1000).toISOString().slice(0, 10);
let plist = [], pWhole = false;   // pWhole = ポジションの一覧を全期間で出す
function posOf() {
  if (!POS) return [];
  const ks = keysOf(ea).map(k => k.split("@")[0]), all = ks.includes("all");
  return POS.filter(p => dayOk(dayOf(p[3])) && (sym === "all" || p[1] === sym) && (all || ks.some(k => keyHasMagic(k, p[0]))));
}
// ポジションの EA のキャラの色（12-10 なおちゃん「ポジション毎の一覧、ぱっと見で分かるように EA カラーに」）。手動・ほかはシルバー
function colorOfMagic(mg) {
  const e = (D.eas || []).find(x => !x.sum && (x.key === "m" + mg || x.key === String(mg)));
  const n = e ? e.name + " " + nameOf(e) : "", hit = CHARA.find(([re]) => re.test(n));
  const c = hit ? hit[1] : "#c9ced6";
  // ナミ・なぎの A・B は同じキャラ色の濃さちがい（12-10 なおちゃん「A 薄目・B ちょい濃い目」）
  if (SUM_MAGS.length > 1 && mg === SUM_MAGS[0]) return `color-mix(in srgb,${c} 55%,#ffffff)`;
  if (SUM_MAGS.length > 1 && mg === SUM_MAGS[1]) return `color-mix(in srgb,${c} 75%,#000000)`;
  return c;
}
// チャートの A・B の線もポジション一覧と同じ濃さちがい（A 薄め・B 濃いめ）。今のキャラ色（--gold）から作る
const AB_CLR = ["color-mix(in srgb,var(--gold) 55%,#ffffff)", "color-mix(in srgb,var(--gold) 75%,#000000)"];
const abTint = mg => SUM_MAGS.length > 1 && mg === SUM_MAGS[0] ? 4 : SUM_MAGS.length > 1 && mg === SUM_MAGS[1] ? 13 : 7;   // 行の色の濃さ（%）
function eaNameOfMagic(mg) {
  const e = (D.eas || []).find(x => !x.sum && (x.key === "m" + mg || x.key === String(mg)));
  return e ? labelOf(nameOf(e)) : mg === 0 ? labelOf(MANUAL) : "−";
}

// rows: "YYYY-MM-DD" -> {pl, lp, sp, n, dd, pc, w}  pc = 決済まで済んだポジション数、w = そのうちプラスの数（勝率用）
function buildRows(keys, pl) {
  const rows = {};
  for (const k of keys)
    for (const r of (D.days[k] || [])) {
      if (!dayOk(r[0])) continue;
      const o = rows[r[0]] || (rows[r[0]] = {pl: 0, lp: 0, sp: 0, n: 0, dd: null, gp: 0, gl: 0, im: 0, pc: 0, w: 0, up: null});
      o.pl += r[1]; o.lp += r[2]; o.sp += r[3]; o.n += r[4];
      if (r[5] !== null && r[5] !== undefined) o.dd = (o.dd || 0) + r[5];   // 同じ名前の EA をまとめるときは含み損を足す（目安）
      o.gp += r[6] || 0; o.gl += r[7] || 0; o.im += r[8] || 0;
      if (r[9] !== null && r[9] !== undefined) o.up = (o.up || 0) + r[9];   // 最大含み益（12-10 からの版。まとめるときは足す目安）
    }
  for (const p of pl) { const o = rows[dayOf(p[3])]; if (o) { o.pc++; if (p[8] > 0) o.w++; } }
  return rows;
}
// A・B 別（ナミ・なぎの「A+B 合計」を選んでいるとき）: [{lab:"A（M5）", rows}, {lab:"B（M15）", rows}]
let AB = [];
function abMembers() {
  const g = groups().find(x => x.name === ea);
  if (!g || !g.sum || !SUM_MAGS.length) return [];
  return (D.eas || []).filter(e => !e.sum && SUM_MAGS.some(mg => e.key === "m" + mg || e.key === String(mg)));
}
function shortLab(e) { const n = nameOf(e), i = n.lastIndexOf(" "); return i >= 0 ? n.slice(i + 1) : n; }
function load() {
  plist = posOf();
  rows = buildRows(keysOf(ea), plist);
  const sfx = sym === "all" ? "" : "@" + sym;
  AB = abMembers().map(e => {
    const mg = Number(e.key.replace(/^m/, ""));
    return {lab: shortLab(e), rows: buildRows([e.key + sfx], plist.filter(p => p[0] === mg))};
  });
  const ms = new Set(Object.keys(rows).map(d => d.slice(0, 7)));
  if (D.generated && /^\d{4}/.test(D.generated)) ms.add(D.generated.slice(0, 7).replace(".", "-"));
  months = [...ms].sort();
  if (!months.length) months = [new Date().toISOString().slice(0, 7)];
  years = [...new Set(months.map(x => x.slice(0, 4)))].sort();
}
const bal = {}; for (const b of (D.balance || [])) bal[b[0]] = b[1];

function monthRows(m) { return Object.keys(rows).filter(d => d.startsWith(m)).sort().map(d => [d, rows[d]]); }
// PF = 総利益 ÷ 総損失、RF = 純損益 ÷ 最大ドローダウン（期間のはじめから、決済した損益の累計の山から谷まで。
//      谷には、その日の途中の決済損益のいちばん低い所と最大含み損の深い方を使う目安）
function sum(list) {
  const t = {pl: 0, lp: 0, sp: 0, n: 0, dd: null, win: 0, lose: 0, gp: 0, gl: 0, mdd: 0, pc: 0, w: 0, up: null, rdd: 0};
  let cum = 0, peak = 0;
  for (const [, r] of [...list].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
    const trough = cum + Math.min(r.im || 0, r.dd === null || r.dd === undefined ? 0 : r.dd, 0);
    t.mdd = Math.max(t.mdd, peak - trough);
    cum += r.pl; peak = Math.max(peak, cum); t.rdd = Math.min(t.rdd, cum - peak);   // 決済した損益でいちばん下がった額
    t.gp += r.gp || 0; t.gl += r.gl || 0;
    t.pl += r.pl; t.lp += r.lp; t.sp += r.sp; t.n += r.n; t.pc += r.pc || 0; t.w += r.w || 0;
    if (r.dd !== null && r.dd !== undefined) t.dd = t.dd === null ? r.dd : Math.min(t.dd, r.dd);
    if (r.up !== null && r.up !== undefined) t.up = t.up === null ? r.up : Math.max(t.up, r.up);
    if (r.pl > 0.5) t.win++; else if (r.pl < -0.5) t.lose++;
  }
  t.pf = t.gl < -0.5 ? t.gp / -t.gl : (t.gp > 0.5 ? Infinity : null);
  t.rf = t.mdd > 0.5 ? t.pl / t.mdd : (t.pl > 0.5 ? Infinity : null);
  return t;
}
function ratio(v) { return v === null || v === undefined ? "−" : v === Infinity ? "∞" : v.toFixed(2); }
// 勝率 = プラスで閉じたポジション ÷ 閉じたポジション（ポジションのデータがある版だけ）
const upTd = v => `<td class="${v === null || v === undefined || v < 0.5 ? "zero" : "plus"}">${fmt(v)}</td>`;
const wr = t => POS && t.pc ? Math.round(t.w / t.pc * 100) + "%" : "−";
function rcls(v, good) { return v === null || v === undefined ? "zero" : v >= good ? "plus" : v < 1 ? "minus" : ""; }

// 12-10 なおちゃん「各 EA に切り替えると、みんなのカラーに」: 選んだ EA のキャラの色を、金色の所（ボタン・線・枠）に使う。
// 赤（マイナス・売り）はそのまま。プラスもキャラの色。「すべて」「EA 合計」「手動」・ほかの EA はシルバー（プラスは濃いめの青）
const CHARA = [[/NAGI/i, "#a98be8"], [/NAMITORE|NMT/i, "#7fd3ff"], [/MADOUME|HSG|SMC/i, "#7fdca2"], [/TREND|TrendGrid|GTG/i, "#e6c766"]];
function charaColor(sel) {
  const g = groups().find(x => x.name === sel); if (!g) return null;
  const names = (D.eas || []).filter(e => g.keys.includes(e.key)).map(e => e.name).concat([sel]).join(" ");
  const hit = CHARA.find(([re]) => re.test(names)); return hit ? hit[1] : null;
}
function applyColor() {   // プラスの色もキャラの色に（12-10 なおちゃん「損益のプラス緑も各カラーで」）。赤はそのまま
  const c = charaColor(ea), s = document.documentElement.style;
  s.setProperty("--gold", c || "#c9ced6");   // だれのものでもないとき（すべて・EA 合計・手動・ほかの EA）はシルバー（12-10 トレンの金とかぶらないように）
  s.setProperty("--plus", c || "#3d7eff");   // 合計（すべて・EA 合計・手動）のプラスは濃いめの青（12-10 なおちゃん）
  s.setProperty("--long", c || "#5b93ff");   //「買い」の字もキャラの色（12-10 なおちゃん）。売りの赤・土曜の青はそのまま
}
function pick(name) { ea = name; const cur = months[mi], cy = years[yi]; load(); mi = months.indexOf(cur); if (mi < 0) mi = months.length - 1; yi = years.indexOf(cy); if (yi < 0) yi = years.length - 1; selDay = null; applyColor(); render(); }
function pickSym(s) { sym = s; pick(ea); }
function renderEA() {
  const box = document.getElementById("ea"); box.innerHTML = "";
  // 表示している期間に取引がない EA（HAMA の EA を使う前の古い EA など）は、ボタンを出さない（選んでいるものは出す）
  const hasData = g => g.name === ea || g.keys.some(k => (D.days[k] || []).some(r => dayOk(r[0]) && (r[4] || Math.abs(r[1]) > 0.5)));
  const gs = groups().filter(hasData), nonManual = gs.filter(g => g.name !== MANUAL);
  const list = [{name: "all"}, ...(nonManual.filter(g => !g.sum).length && gs.length > 1 ? [{name: EA_ALL}] : []), ...nonManual.map(g => ({name: g.name})), ...gs.filter(g => g.name === MANUAL).map(g => ({name: g.name}))];
  for (const g of list) {
    const b = document.createElement("button");
    b.textContent = labelOf(g.name); b.setAttribute("aria-pressed", g.name === ea);
    b.onclick = () => pick(g.name);
    box.appendChild(b);
  }
  // 銘柄（2 つ以上あるときだけ出す）
  const srow = document.getElementById("symrow"), sbox = document.getElementById("sym");
  srow.style.display = SYMS.length > 1 ? "" : "none";
  sbox.innerHTML = "";
  for (const s of ["all", ...SYMS]) {
    const b = document.createElement("button");
    b.textContent = s === "all" ? "すべて" : s; b.setAttribute("aria-pressed", s === sym);
    b.onclick = () => pickSym(s);
    sbox.appendChild(b);
  }
  if (ea !== "all" && ea !== EA_ALL) {   // 選んでいる EA の名前を変える（同じ名前にすると 1 つにまとまる）
    const r = document.createElement("button");
    r.className = "rename"; r.textContent = "✎ 名前を変える"; r.title = "この EA の表示名を変えます。ほかの EA と同じ名前にすると、まとめて集計します";
    r.onclick = () => {
      const g = groups().find(x => x.name === ea); if (!g) return;
      const v = prompt("この EA の名前（ほかの EA と同じ名前にすると、まとめて集計します。空にすると元の名前に戻ります）", ea);
      if (v === null) return;
      for (const k of g.keys) { if (v.trim()) custom[k] = v.trim(); else delete custom[k]; }
      try { localStorage.setItem(NAMES_KEY, JSON.stringify(custom)); } catch (e) {}
      const ng = groups().find(x => x.keys.includes(g.keys[0]));
      pick(ng ? ng.name : "all");
    };
    box.appendChild(r);
  }
}

// いちばん上のまとめ: 口座残高と口座全体の収支（いつも口座全体）・選んでいる分の収支
function renderSummary() {
  const bl = D.balance || [], last = bl.length ? bl[bl.length - 1] : null;
  const acc = sum((D.days.all || []).filter(r => dayOk(r[0])).map(r => [r[0], {pl: r[1], lp: r[2], sp: r[3], n: r[4], dd: r[5], gp: r[6], gl: r[7], im: r[8]}]));
  const t = sum(Object.entries(rows));
  const what = labelOf(ea) + (sym !== "all" ? " ・ " + sym : "");
  const ld = last ? `${Number(last[0].slice(0, 4))}/${Number(last[0].slice(5, 7))}/${Number(last[0].slice(8))} 時点` : "";
  const third = ea === "all" && sym === "all"
    ? `<div class="card"><div class="k">全期間の決済本数（口座全体）</div><div class="v">${acc.n}</div><div class="s2">勝ち日 ${acc.win} ・ 負け日 ${acc.lose}</div></div>`
    : `<div class="card"><div class="k">全期間の収支（${what}）</div><div class="v ${cls(t.pl)}">${fmt(t.pl)}</div><div class="s2">PF ${ratio(t.pf)} ・ RF ${ratio(t.rf)} ・ 決済 ${t.n} 本</div></div>`;
  document.getElementById("summary").innerHTML =
    `<div class="card bal"><div class="k">口座残高（口座全体）</div><div class="v">${last ? fmt(last[1], false) : "−"}</div><div class="s2">${ld}</div></div>` +
    `<div class="card"><div class="k">口座全体の収支（${HAS_OLD && !showOld ? "HAMA の EA を使いはじめてから" : "全期間"}）</div><div class="v ${cls(acc.pl)}">${fmt(acc.pl)}</div><div class="s2">すべての EA と手動の合計 ・ PF ${ratio(acc.pf)} ・ RF ${ratio(acc.rf)}</div></div>` +
    third;
}

// 目もりの間かく（1・2・5 × 10 の n 乗）と、目もりの金額（円は 1 万円から「万円」）
function niceStep(raw) { const e = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }
function axisFmt(v, sign) {
  const s = sign ? (v > 0.5 ? "+" : v < -0.5 ? "−" : "") : (v < 0 ? "−" : ""), a = Math.abs(v);
  if (yen && a >= 10000) return s + (a / 10000).toLocaleString("ja-JP", {maximumFractionDigits: 1}) + "万円";
  return s + CUR_PRE + a.toLocaleString("ja-JP", {maximumFractionDigits: yen ? 0 : 2}) + (yen ? "円" : CUR_SUF);
}
// 損益の推移（選んでいる分の損益の累計）／口座残高の推移（口座全体）。表示中の月に薄い帯
function renderChart() {
  const tabs = document.getElementById("ctabs");
  tabs.innerHTML = "";
  for (const [k, l] of [["pl", "損益の累計"], ["bal", "口座残高"]]) {
    const b = document.createElement("button");
    b.textContent = l; b.setAttribute("aria-pressed", k === cmode);
    b.onclick = () => { cmode = k; renderChart(); };
    tabs.appendChild(b);
  }
  const svg = document.getElementById("chart"), cx = document.getElementById("cx"), note = document.getElementById("cnote");
  let pts;
  if (cmode === "bal") pts = (D.balance || []).filter(b => dayOk(b[0])).map(b => [b[0], b[1]]);
  else { let c = 0; pts = Object.keys(rows).sort().map(d => [d, c += rows[d].pl]); if (pts.length) pts.unshift([pts[0][0], 0]); }
  if (pts.length < 2) {
    svg.innerHTML = ""; cx.innerHTML = ""; note.textContent = "データがありません"; return;
  }
  const W = 1000, H = 260, P = 12;
  const ts = pts.map(p => Date.parse(p[0] + "T00:00:00")), vs = pts.map(p => p[1]);
  const t0 = ts[0], t1 = Math.max(ts[ts.length - 1], t0 + 86400000);
  // A・B の線（A+B 合計を選んで「損益の累計」のとき）
  const abl = cmode === "pl" && AB.length > 1 ? AB.map(x => { let c = 0; const ps = Object.keys(x.rows).sort().map(d => [Date.parse(d + "T00:00:00"), c += x.rows[d].pl]); return ps; }) : [];
  let lo = Math.min(...vs, ...abl.flat().map(q => q[1])), hi = Math.max(...vs, ...abl.flat().map(q => q[1]));
  if (cmode === "pl") { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
  if (hi - lo < 1) { hi += 1; lo -= 1; }
  const X = t => (t - t0) / (t1 - t0) * W, Y = v => P + (hi - v) / (hi - lo) * (H - 2 * P);
  const line = pts.map((p, i) => `${X(ts[i]).toFixed(1)},${Y(vs[i]).toFixed(1)}`).join(" ");
  const base = cmode === "pl" ? Y(0) : H - P;
  const m = months[mi], [Y1, M1] = m.split("-").map(Number), yy = Number(years[yi]);
  const ms = vmode === "y" ? Date.parse(`${yy}-01-01T00:00:00`) : Date.parse(`${m}-01T00:00:00`), me = vmode === "y" ? new Date(yy + 1, 0, 1).getTime() : new Date(Y1, M1, 1).getTime();
  const bx = Math.max(0, X(ms)), bw = Math.max(0, Math.min(W, X(me)) - bx);
  svg.innerHTML =
    `<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity=".35"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></linearGradient></defs>` +
    (bw > 0 ? `<rect x="${bx.toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="#ffffff" fill-opacity=".05"/>` : "") +
    (cmode === "pl" ? `<line x1="0" x2="${W}" y1="${base.toFixed(1)}" y2="${base.toFixed(1)}" stroke="#a9aeb9" stroke-opacity=".45" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>` : "") +
    `<polygon points="${X(ts[0]).toFixed(1)},${base.toFixed(1)} ${line} ${X(ts[ts.length - 1]).toFixed(1)},${base.toFixed(1)}" fill="url(#cg)"/>` +
    `<polyline points="${line}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
    abl.map((ps, i) => ps.length < 2 ? "" : `<polyline points="${ps.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(" ")}" fill="none" style="stroke:${AB_CLR[i]}" stroke-width="${i ? 1.8 : 1.5}" stroke-dasharray="${i ? "5 3" : ""}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("");
  const dfmt = d => `${d.slice(0, 4)}/${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
  // 12-10 なおちゃん「金額もだせる？」: 左に目もり（金額）、右はしに今の金額、グラフの上でマウス（指）を動かすと、その日の金額
  const step = niceStep((hi - lo) / 4), ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(v);
  svg.insertAdjacentHTML("afterbegin", ticks.map(v => `<line x1="0" x2="${W}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#ffffff" stroke-opacity=".07" vector-effect="non-scaling-stroke"/>`).join(""));
  const pc = v => (Y(v) / H * 100).toFixed(2) + "%", cy = document.getElementById("cy"), tip = document.getElementById("ctip"), box = document.getElementById("cbox");
  const sgn = cmode === "pl", last = vs[vs.length - 1];
  const baseY = ticks.map(v => `<span style="top:${pc(v)}">${axisFmt(v, sgn)}</span>`).join("");
  const lastLab = `<span class="last" style="top:${pc(last)}">${fmt(last, sgn)}</span>`;
  cy.innerHTML = baseY + lastLab; tip.hidden = true;
  const abAt = (i, t) => { let v = 0; for (const q of abl[i]) { if (q[0] <= t) v = q[1]; else break; } return v; };
  box.onpointermove = e => {
    const r = box.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width * W;
    let k = 0; for (let i = 1; i < ts.length; i++) if (Math.abs(X(ts[i]) - fx) < Math.abs(X(ts[k]) - fx)) k = i;
    const xp = X(ts[k]) / W * 100;
    cy.innerHTML = baseY + `<i style="left:${xp.toFixed(2)}%"></i><b style="left:${xp.toFixed(2)}%;top:${pc(vs[k])}"></b>`;
    tip.innerHTML = `<div style="color:var(--muted)">${dfmt(pts[k][0])}</div><div style="color:var(--gold);font-weight:700">${fmt(vs[k], sgn)}</div>` +
      (abl.length ? AB.map((x, i) => `<div style="color:${AB_CLR[i]}">${x.lab} ${fmt(abAt(i, ts[k]), true)}</div>`).join("") : "");
    tip.hidden = false;
    const left = xp / 100 * r.width, tw = tip.offsetWidth;
    tip.style.left = (left + 12 + tw > r.width ? Math.max(0, left - tw - 12) : left + 12) + "px";   // 右はしでは線の左に出す
  };
  box.onpointerleave = () => { cy.innerHTML = baseY + lastLab; tip.hidden = true; };
  cx.innerHTML = `<span>${dfmt(pts[0][0])}</span><span>${dfmt(pts[pts.length - 1][0])}</span>`;
  const what = cmode === "bal" ? "口座全体" : labelOf(ea) + (sym !== "all" ? " ・ " + sym : "");
  note.textContent = (abl.length ? `太い線 = A+B 合計・薄い線 = ${AB[0].lab}・濃い点線 = ${AB[1].lab} ・ ` : "") + `${what} ・ いちばん高い所 ${fmt(Math.max(...vs), cmode === "pl")} ・ いちばん低い所 ${fmt(Math.min(...vs), cmode === "pl")}（薄い帯 = 表示中の${vmode === "y" ? "年" : "月"}）`;
}

// 「今日」= レポートを作った日（サーバー時間）。日付の計算は UTC で（サーバー時間をそのまま日付にしているため）
function todayKey() {
  const g = (D.generated || "").slice(0, 10).replace(/\./g, "-");
  return /^\d{4}-\d\d-\d\d$/.test(g) ? g : new Date().toISOString().slice(0, 10);
}
function addDays(key, n) { const d = new Date(key + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const wdOf = key => new Date(key + "T00:00:00Z").getUTCDay();
const dlab = key => `${Number(key.slice(5, 7))}/${Number(key.slice(8))}（${WD[wdOf(key)]}）`;
const wdCls = key => wdOf(key) === 0 ? "sun" : wdOf(key) === 6 ? "sat" : "";
const td = v => `<td class="${cls(v)}">${fmt(v)}</td>`;

// 直近 1 週間（スマホの成績表と同じ。取引がない日も出す）
function renderRecent() {
  const today = todayKey(), list = [];
  let h = `<thead><tr><th>日付</th><th>損益</th><th>買い</th><th>売り</th><th>決済</th><th>勝率</th></tr></thead><tbody>`;
  for (let i = 0; i < 7; i++) {
    const k = addDays(today, -i), r = rows[k];
    if (r) { list.push([k, r]); h += `<tr class="${wdCls(k)}"><td>${dlab(k)}</td>${td(r.pl)}${td(r.lp)}${td(r.sp)}<td>${r.n}</td><td>${wr(r)}</td></tr>`; }
    else h += `<tr class="nil ${wdCls(k)}"><td>${dlab(k)}</td><td colspan="5">取引なし</td></tr>`;
  }
  const t = sum(list);
  h += `<tr class="sum"><td>7 日の合計</td>${td(t.pl)}${td(t.lp)}${td(t.sp)}<td>${t.n}</td><td>${wr(t)}</td></tr></tbody>`;
  document.getElementById("recent").innerHTML = h;
}

// 期間のまとめ（今週・先週・今月・先月・今年・これまで。週は月曜から）
function renderPeriods() {
  const today = todayKey(), mon = addDays(today, -((wdOf(today) + 6) % 7)), lmon = addDays(mon, -7);
  const m1 = today.slice(0, 8) + "01", lm1 = addDays(m1, -1).slice(0, 8) + "01", y1 = today.slice(0, 5) + "01-01";
  const all = Object.entries(rows), inR = (a, b) => all.filter(([d]) => d >= a && (!b || d < b));
  const P = [["今週", inR(mon)], ["先週", inR(lmon, mon)], ["今月", inR(m1)], ["先月", inR(lm1, m1)], ["今年", inR(y1)], ["これまで", all]];
  { const a = sum(all); document.getElementById("pextra").innerHTML = `これまでの買い <span class="${cls(a.lp)}">${fmt(a.lp)}</span> ・ 売り <span class="${cls(a.sp)}">${fmt(a.sp)}</span>。決済した損益でいちばん下がったとき <span class="${a.rdd < -0.5 ? "minus" : "zero"}">${fmt(a.rdd)}</span>。`; }
  document.getElementById("periods").innerHTML =
    `<thead><tr><th>期間</th><th>損益</th><th>決済</th><th>勝率</th><th>勝ち日 / 負け日</th><th>PF</th></tr></thead><tbody>` +
    P.map(([k, l]) => { const t = sum(l); return `<tr><td>${k}</td>${td(t.pl)}<td>${t.n}</td><td>${wr(t)}</td><td>${t.win} / ${t.lose}</td><td class="${rcls(t.pf, 1)}">${l.length ? ratio(t.pf) : "−"}</td></tr>`; }).join("") + `</tbody>`;
}

// 週ごとの一覧（月曜から日曜。新しい週が上）。行を押すと、その週の月曜がある月へ
function renderWeekly() {
  const wk = {};
  for (const [d, r] of Object.entries(rows)) { const mon = addDays(d, -((wdOf(d) + 6) % 7)); (wk[mon] = wk[mon] || []).push([d, r]); }
  const ks = Object.keys(wk).sort().reverse();
  let h = `<thead><tr><th>週</th><th>損益</th>${abHead()}<th>買い</th><th>売り</th><th>勝ち日 / 負け日</th><th>決済本数</th><th>勝率</th><th>最大含み損</th><th>最大含み益</th><th>PF</th></tr></thead><tbody>`;
  h += ks.map(k => { const s = sum(wk[k]), e = addDays(k, 6);
    return `<tr class="click" data-m="${k.slice(0, 7)}"><td>${Number(k.slice(0, 4)) !== Number(todayKey().slice(0, 4)) ? k.slice(0, 4) + "/" : ""}${Number(k.slice(5, 7))}/${Number(k.slice(8))} 〜 ${Number(e.slice(5, 7))}/${Number(e.slice(8))}</td>${td(s.pl)}${abSumCells(wk[k])}${td(s.lp)}${td(s.sp)}<td>${s.win} / ${s.lose}</td><td>${s.n}</td><td>${wr(s)}</td><td class="${s.dd === null ? "zero" : "minus"}">${fmt(s.dd)}</td>${upTd(s.up)}<td class="${rcls(s.pf, 1)}">${ratio(s.pf)}</td></tr>`; }).join("");
  if (!ks.length) h += `<tr><td colspan="10" class="empty-msg">取引はありません</td></tr>`;
  const tb = document.getElementById("weekly"); tb.innerHTML = h + "</tbody>";
  tb.querySelectorAll("tr[data-m]").forEach(tr => tr.onclick = () => { const i = months.indexOf(tr.dataset.m); if (i >= 0) { mi = i; selDay = null; render(); window.scrollTo({top: document.getElementById("cal").getBoundingClientRect().top + window.scrollY - 160, behavior: "smooth"}); } });
}

// A・B のくらべ（A+B 合計を選んでいるときだけ）
function abPeriods() {
  const today = todayKey(), mon = addDays(today, -((wdOf(today) + 6) % 7)), lmon = addDays(mon, -7);
  const m1 = today.slice(0, 8) + "01", lm1 = addDays(m1, -1).slice(0, 8) + "01", y1 = today.slice(0, 5) + "01-01";
  return [["今週", mon, null], ["先週", lmon, mon], ["今月", m1, null], ["先月", lm1, m1], ["今年", y1, null], ["これまで", "", null]];
}
function renderAB() {
  const box = document.getElementById("abbox");
  box.hidden = AB.length < 2;
  if (box.hidden) return;
  const pick = (rs, a, b) => Object.entries(rs).filter(([d]) => d >= a && (!b || d < b));
  let h = `<thead><tr><th rowspan="2">期間</th>${AB.map(x => `<th colspan="5" style="text-align:center;color:var(--gold)">${x.lab}</th>`).join("")}<th rowspan="2">合計</th></tr><tr>` +
    AB.map(() => `<th>損益</th><th>決済</th><th>勝率</th><th>PF</th><th>最大含み損</th>`).join("") + `</tr></thead><tbody>`;
  for (const [k, a, b] of abPeriods()) {
    const ts = AB.map(x => { const l = pick(x.rows, a, b); return [sum(l), l.length]; });
    h += `<tr><td>${k}</td>` + ts.map(([s, n]) => `${td(s.pl)}<td>${s.n}</td><td>${wr(s)}</td><td class="${rcls(s.pf, 1)}">${n ? ratio(s.pf) : "−"}</td><td class="${s.dd === null ? "zero" : "minus"}">${fmt(s.dd)}</td>`).join("") +
      `${td(ts.reduce((v, [s]) => v + s.pl, 0))}</tr>`;
  }
  document.getElementById("abtbl").innerHTML = h + "</tbody>";
}
const abCells = d => AB.length < 2 ? "" : AB.map(x => { const r = x.rows[d]; return r ? td(r.pl) : `<td class="zero">−</td>`; }).join("");
const abHead = () => AB.length < 2 ? "" : AB.map(x => `<th>${x.lab}</th>`).join("");
const abSumCells = list => AB.length < 2 ? "" : AB.map(x => td(sum(list.map(([d]) => [d, x.rows[d]]).filter(([, r]) => r)).pl)).join("");

// ポジションごとの一覧（表示中の月。カレンダーや日ごとの一覧で日を押すと、その日だけ）
function holdStr(s) {
  s = Math.max(0, s);
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
}
function tStr(t, withYear) {
  const d = new Date(t * 1000);
  return (withYear ? d.getUTCFullYear() + "/" : "") + `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}
function renderPositions(m) {
  const tb = document.getElementById("positions"), note = document.getElementById("pnote"), back = document.getElementById("pall");
  back.hidden = !selDay;
  if (!POS) {
    note.textContent = "";
    tb.innerHTML = `<tbody><tr><td class="empty-msg">この版の EA では、ポジションごとの一覧はまだ出ません。新しい版の EA で「成績」を押すと出ます。</td></tr></tbody>`;
    return;
  }
  const list = plist.filter(p => selDay ? dayOf(p[3]) === selDay : pWhole || dayOf(p[3]).startsWith(m)).sort((a, b) => b[3] - a[3]);
  document.getElementById("pwhole").textContent = pWhole ? (vmode === "y" ? "表示中の年だけにする" : "表示中の月だけにする") : "全期間を見る";
  document.getElementById("pwhole").hidden = !!selDay;
  const showEA = ea === "all" || ea === EA_ALL || SUM_KEYS.size > 0 && (groups().find(g => g.name === ea) || {}).sum;
  const showSym = SYMS.length > 1 && sym === "all";
  const w = list.filter(p => p[8] > 0).length, tot = list.reduce((a, p) => a + p[8], 0);
  note.textContent = (selDay ? dlab(selDay) + " の分" : pWhole ? "全期間" : (m.length === 4 ? `${m}年の分` : `${Number(m.slice(5))}月の分`)) + ` ・ ${list.length} 本` + (list.length ? ` ・ 勝ち ${w} ・ 勝率 ${Math.round(w / list.length * 100)}%` : "") + " ・ 決済した日時の新しい順";
  let h = `<thead><tr><th>決済した日時</th><th>損益</th>${showEA ? "<th>EA</th>" : ""}${showSym ? "<th>銘柄</th>" : ""}<th>向き</th><th>ロット</th><th>建てた日時</th><th>建値</th><th>決済値</th><th>保有時間</th></tr></thead><tbody>`;
  h += list.map(p => { const c = colorOfMagic(p[0]); return `<tr class="pc" style="--c:${c};--t:${abTint(p[0])}%"><td class="num">${tStr(p[3], pWhole && !selDay)}</td>${td(p[8])}${showEA ? `<td class="pea"><i></i>${eaNameOfMagic(p[0])}</td>` : ""}${showSym ? `<td>${p[1]}</td>` : ""}` +
    `<td class="dir ${p[4] > 0 ? "long" : "short"}">${p[4] > 0 ? "買い" : "売り"}</td><td>${Number(p[5]).toFixed(2)}</td><td>${tStr(p[2], dayOf(p[2]).slice(0, 4) !== dayOf(p[3]).slice(0, 4))}</td>` +
    `<td>${p[6]}</td><td>${p[7]}</td><td>${holdStr(p[3] - p[2])}</td></tr>`; }).join("");
  const cols = 8 + (showEA ? 1 : 0) + (showSym ? 1 : 0);
  if (!list.length) h += `<tr><td colspan="${cols}" class="empty-msg">${selDay ? "この日に決済したポジションはありません" : (m.length === 4 ? "この年に決済したポジションはありません" : "この月に決済したポジションはありません")}</td></tr>`;
  h += `</tbody>` + (list.length ? `<tfoot><tr><td>合計</td>${td(tot)}<td colspan="${cols - 2}"></td></tr></tfoot>` : "");
  tb.innerHTML = h;
}

function render() {
  renderEA();
  renderSummary();
  renderRecent();
  renderPeriods();
  renderAB();
  renderStart();
  renderVTabs();
  renderChart();
  if (vmode === "y") { renderYear(); renderWeekly(); renderMonthly(); return; }
  const m = months[mi], [Y, M] = m.split("-").map(Number);
  document.getElementById("mlabel").textContent = `${Y}年${M}月`;
  document.getElementById("prev").disabled = mi <= 0;
  document.getElementById("next").disabled = mi >= months.length - 1;
  const list = monthRows(m), t = sum(list);

  document.getElementById("cards").innerHTML = cardsHtml(t, "月の損益");

  // カレンダー（日曜はじまり）
  const cal = document.getElementById("cal"); cal.className = "cal";
  let h = WD.map((w, i) => `<div class="wd ${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</div>`).join("");
  const first = new Date(Y, M - 1, 1).getDay(), days = new Date(Y, M, 0).getDate();
  const maxAbs = Math.max(1, ...list.map(([, r]) => Math.abs(r.pl)));
  const today = (D.generated || "").slice(0, 10).replace(/\./g, "-");
  for (let i = 0; i < first; i++) h += `<div class="day empty"></div>`;
  for (let d = 1; d <= days; d++) {
    const key = `${m}-${pad(d)}`, r = rows[key];
    let bg = "", body = "";
    if (r) {
      const a = 0.12 + 0.5 * Math.min(1, Math.abs(r.pl) / maxAbs);
      bg = r.pl > 0.5 ? `background:rgba(63,207,142,${a.toFixed(2)});background:color-mix(in srgb,var(--plus) ${Math.round(a * 100)}%,transparent)` : r.pl < -0.5 ? `background:rgba(255,107,102,${a.toFixed(2)})` : "";
      body = `<span class="s">決済 ${r.n}本</span>` +
             (r.dd !== null && r.dd !== undefined ? `<span class="s">含み損 ${fmt(r.dd, false)}</span>` : "") +
             (r.up !== null && r.up !== undefined ? `<span class="s">含み益 ${fmt(r.up)}</span>` : "") +
             (AB.length > 1 ? AB.map(x => x.rows[key] ? `<span class="s">${x.lab.slice(0, 1)} ${fmt(x.rows[key].pl)}</span>` : "").join("") : "") +
             `<span class="p ${cls(r.pl)}"${a > 0.4 ? (r.pl > 0.5 && charaColor(ea) ? ' style="color:#0b0c0e"' : ' style="color:#fff"') : ""}>${fmt(r.pl)}</span>`;   // 濃いプラスの日は、明るいキャラ色の上なので黒い字（合計の青の上は白い字）
    }
    h += `<div class="day${key === today ? " today" : ""}${key === selDay ? " sel" : ""}" data-d="${key}" style="${bg}"><span class="d">${d}</span>${body}</div>`;
  }
  cal.innerHTML = h;
  cal.querySelectorAll(".day[data-d]").forEach(el => el.onclick = () => { selDay = el.dataset.d; render(); document.getElementById("positions").scrollIntoView({block: "start", behavior: "smooth"}); });   // その日のポジションへ

  // 日ごとの一覧
  const showBal = ea === "all" && sym === "all";
  document.getElementById("dhead").firstChild.textContent = "日ごとの一覧 ";
  document.getElementById("dnote").textContent = list.length ? `${list.length} 日` : "";
  let th = `<thead><tr><th>日付</th><th>損益</th>${abHead()}<th>買い</th><th>売り</th><th>決済本数</th><th>勝率</th><th>最大含み損</th><th>最大含み益</th>${showBal ? "<th>終了時の残高</th>" : ""}</tr></thead>`;
  let tb = list.map(([d, r]) => {
    return `<tr data-d="${d}" class="click ${d === selDay ? "sel" : ""} ${wdCls(d)}"><td>${dlab(d)}</td>` +
      `<td class="${cls(r.pl)}">${fmt(r.pl)}</td>${abCells(d)}<td class="${cls(r.lp)}">${fmt(r.lp)}</td><td class="${cls(r.sp)}">${fmt(r.sp)}</td>` +
      `<td>${r.n}</td><td>${wr(r)}</td><td class="${r.dd === null || r.dd === undefined ? "zero" : "minus"}">${fmt(r.dd)}</td>${upTd(r.up)}${showBal ? `<td>${bal[d] !== undefined ? fmt(bal[d], false) : "−"}</td>` : ""}</tr>`;
  }).join("");
  const tf = list.length ? `<tfoot><tr><td>合計</td><td class="${cls(t.pl)}">${fmt(t.pl)}</td>${abSumCells(list)}<td class="${cls(t.lp)}">${fmt(t.lp)}</td><td class="${cls(t.sp)}">${fmt(t.sp)}</td><td>${t.n}</td><td>${wr(t)}</td><td class="${t.dd === null ? "zero" : "minus"}">${fmt(t.dd)}</td>${upTd(t.up)}${showBal ? "<td></td>" : ""}</tr></tfoot>` : "";
  document.getElementById("daily").innerHTML = th + `<tbody>${tb || `<tr><td colspan="${9 + AB.length}" class="empty-msg">この月の取引はありません</td></tr>`}</tbody>` + tf;
  // 日ごとの一覧の行を押すと、その日のポジションだけを下に出す（もう一度押すと月全体）
  document.querySelectorAll("#daily tr[data-d]").forEach(tr => tr.onclick = () => {
    selDay = selDay === tr.dataset.d ? null : tr.dataset.d; render();
    document.getElementById("positions").scrollIntoView({block: "start", behavior: "smooth"});
  });
  renderPositions(m);
  renderWeekly();
  renderMonthly();
}

// 月ごとの一覧（いちばん下。全期間）
function renderMonthly() {
  let mh = `<thead><tr><th>月</th><th>損益</th>${abHead()}<th>買い</th><th>売り</th><th>勝ち日</th><th>負け日</th><th>決済本数</th><th>勝率</th><th>最大含み損</th><th>最大含み益</th><th>PF</th><th>RF</th></tr></thead><tbody>`;
  const allT = sum(Object.entries(rows));
  months.forEach((mm, i) => {
    const s = sum(monthRows(mm));
    const [y, mo] = mm.split("-").map(Number);
    mh += `<tr class="click${i === mi ? " sel" : ""}" data-i="${i}"><td>${y}年${mo}月</td><td class="${cls(s.pl)}">${fmt(s.pl)}</td>${abSumCells(monthRows(mm))}<td class="${cls(s.lp)}">${fmt(s.lp)}</td><td class="${cls(s.sp)}">${fmt(s.sp)}</td><td>${s.win}</td><td>${s.lose}</td><td>${s.n}</td><td>${wr(s)}</td><td class="${s.dd === null ? "zero" : "minus"}">${fmt(s.dd)}</td>${upTd(s.up)}<td class="${rcls(s.pf, 1)}">${ratio(s.pf)}</td><td class="${rcls(s.rf, 1)}">${ratio(s.rf)}</td></tr>`;
  });
  const all = allT;
  mh += `</tbody><tfoot><tr><td>全期間</td><td class="${cls(all.pl)}">${fmt(all.pl)}</td>${abSumCells(Object.entries(rows))}<td class="${cls(all.lp)}">${fmt(all.lp)}</td><td class="${cls(all.sp)}">${fmt(all.sp)}</td><td>${all.win}</td><td>${all.lose}</td><td>${all.n}</td><td>${wr(all)}</td><td class="${all.dd === null ? "zero" : "minus"}">${fmt(all.dd)}</td>${upTd(all.up)}<td class="${rcls(all.pf, 1)}">${ratio(all.pf)}</td><td class="${rcls(all.rf, 1)}">${ratio(all.rf)}</td></tr></tfoot>`;
  const mt = document.getElementById("monthly"); mt.innerHTML = mh;
  mt.querySelectorAll("tr[data-i]").forEach(tr => tr.onclick = () => { mi = Number(tr.dataset.i); vmode = "m"; selDay = null; render(); window.scrollTo({top: 0, behavior: "smooth"}); });
}

// カード（月・年 共通）
function cardsHtml(t, head) {
  return [
    [head, fmt(t.pl), cls(t.pl), "main"],
    ["買い", fmt(t.lp), cls(t.lp), ""],
    ["売り", fmt(t.sp), cls(t.sp), ""],
    ["勝ち日 / 負け日", `${t.win} / ${t.lose}`, "", ""],
    ["決済本数 ・ 勝率", `${t.n} ・ ${wr(t)}`, "", ""],
    ["最大含み損", fmt(t.dd), t.dd === null ? "zero" : "minus", ""],
    ["最大含み益", fmt(t.up), t.up === null || t.up < 0.5 ? "zero" : "plus", ""],
    ["決済でいちばん下がった額", fmt(t.rdd), t.rdd < -0.5 ? "minus" : "zero", ""],
    ["PF（プロフィットファクター）", ratio(t.pf), rcls(t.pf, 1), ""],
    ["RF（リカバリーファクター）", ratio(t.rf), rcls(t.rf, 1), ""],
  ].map(([k, v, c, x]) => `<div class="card ${x}"><div class="k">${k}</div><div class="v ${c}">${v}</div></div>`).join("");
}

// 「月」「年」の切りかえボタン
function renderVTabs() {
  const box = document.getElementById("vtabs"); box.innerHTML = "";
  for (const [k, l] of [["m", "月"], ["y", "年"]]) {
    const b = document.createElement("button");
    b.textContent = l; b.setAttribute("aria-pressed", k === vmode);
    b.onclick = () => {
      if (k === vmode) return;
      if (k === "y") { yi = Math.max(0, years.indexOf(months[mi].slice(0, 4))); }
      else { const y = years[yi], cur = months[mi]; if (!cur.startsWith(y)) { const ms = months.filter(x => x.startsWith(y)); mi = months.indexOf(ms[ms.length - 1]); } }
      vmode = k; selDay = null; render();
    };
    box.appendChild(b);
  }
}

// HAMA の EA を使いはじめた日より前の取引があるときだけ出す案内と切りかえ
function renderStart() {
  const el = document.getElementById("startnote");
  el.hidden = !HAS_OLD;
  if (!HAS_OLD) return;
  const d = `${Number(START.slice(0, 4))}/${Number(START.slice(5, 7))}/${Number(START.slice(8))}`;
  el.innerHTML = showOld
    ? `<span>HAMA の EA を使う前（${d} より前）の取引も出しています。</span><button id="oldbtn">HAMA の EA を使いはじめてからにもどす</button>`
    : `<span>HAMA の EA を使いはじめた ${d} からの成績です（それより前の取引は入れていません）。</span><button id="oldbtn">前の取引も見る</button>`;
  document.getElementById("oldbtn").onclick = () => {
    showOld = !showOld;
    const cur = months[mi], cy = years[yi]; load();
    mi = months.indexOf(cur); if (mi < 0) mi = months.length - 1;
    yi = years.indexOf(cy); if (yi < 0) yi = years.length - 1;
    selDay = null; render();
  };
}

// 年の画面: カード・12 か月のマス・その年の月ごとの一覧・その年のポジション
function renderYear() {
  const y = years[yi];
  document.getElementById("mlabel").textContent = `${y}年`;
  document.getElementById("prev").disabled = yi <= 0;
  document.getElementById("next").disabled = yi >= years.length - 1;
  const ylist = Object.keys(rows).filter(d => d.startsWith(y + "-")).sort().map(d => [d, rows[d]]), t = sum(ylist);
  document.getElementById("cards").innerHTML = cardsHtml(t, "年の損益");
  // 12 か月のマス（押すとその月の「月」の画面へ）
  const ms = Array.from({length: 12}, (_, i) => `${y}-${pad(i + 1)}`);
  const ts = ms.map(m => sum(monthRows(m)));
  const maxAbs = Math.max(1, ...ts.map(s => Math.abs(s.pl)));
  const nowM = (D.generated || "").slice(0, 7).replace(".", "-");
  let h = "";
  ms.forEach((m, i) => {
    const s = ts[i], has = monthRows(m).length > 0;
    let bg = "", body = "";
    if (has) {
      const a = 0.12 + 0.5 * Math.min(1, Math.abs(s.pl) / maxAbs);
      bg = s.pl > 0.5 ? `background:color-mix(in srgb,var(--plus) ${Math.round(a * 100)}%,transparent)` : s.pl < -0.5 ? `background:rgba(255,107,102,${a.toFixed(2)})` : "";
      body = `<span class="s">決済 ${s.n}本 ・ 勝率 ${wr(s)}</span><span class="s">勝ち日 ${s.win} ・ 負け日 ${s.lose}</span>` +
             (s.dd !== null ? `<span class="s">最大含み損 ${fmt(s.dd, false)}</span>` : "") +
             (AB.length > 1 ? AB.map(x => { const r = sum(Object.keys(x.rows).filter(d => d.startsWith(m)).map(d => [d, x.rows[d]])); return `<span class="s">${x.lab.slice(0, 1)} ${fmt(r.pl)}</span>`; }).join("") : "") +
             `<span class="p ${cls(s.pl)}"${a > 0.4 ? (s.pl > 0.5 && charaColor(ea) ? ' style="color:#0b0c0e"' : ' style="color:#fff"') : ""}>${fmt(s.pl)}</span>`;
    }
    h += `<div class="day${m === nowM ? " today" : ""}${has ? "" : " empty"}" ${has ? `data-m="${m}"` : ""} style="${bg}"><span class="d">${i + 1}月</span>${body}</div>`;
  });
  const cal = document.getElementById("cal");
  cal.className = "ycal"; cal.innerHTML = h;
  cal.querySelectorAll(".day[data-m]").forEach(el => el.onclick = () => { mi = months.indexOf(el.dataset.m); vmode = "m"; selDay = null; render(); document.getElementById("cards").scrollIntoView({block: "start", behavior: "smooth"}); });
  // その年の月ごとの一覧（日ごとの一覧の場所）
  document.getElementById("dhead").firstChild.textContent = `${y}年の月ごとの一覧 `;
  const lm = ms.filter(m => monthRows(m).length);
  document.getElementById("dnote").textContent = lm.length ? `${lm.length} か月・押すとその月へ` : "";
  let th = `<thead><tr><th>月</th><th>損益</th>${abHead()}<th>買い</th><th>売り</th><th>決済本数</th><th>勝率</th><th>最大含み損</th><th>PF</th></tr></thead>`;
  let tb = lm.map(m => { const s = sum(monthRows(m));
    return `<tr class="click" data-m="${m}"><td>${Number(m.slice(5))}月</td><td class="${cls(s.pl)}">${fmt(s.pl)}</td>${abSumCells(monthRows(m))}<td class="${cls(s.lp)}">${fmt(s.lp)}</td><td class="${cls(s.sp)}">${fmt(s.sp)}</td><td>${s.n}</td><td>${wr(s)}</td><td class="${s.dd === null ? "zero" : "minus"}">${fmt(s.dd)}</td><td class="${rcls(s.pf, 1)}">${ratio(s.pf)}</td></tr>`; }).join("");
  const tf = lm.length ? `<tfoot><tr><td>${y}年</td><td class="${cls(t.pl)}">${fmt(t.pl)}</td>${abSumCells(ylist)}<td class="${cls(t.lp)}">${fmt(t.lp)}</td><td class="${cls(t.sp)}">${fmt(t.sp)}</td><td>${t.n}</td><td>${wr(t)}</td><td class="${t.dd === null ? "zero" : "minus"}">${fmt(t.dd)}</td><td class="${rcls(t.pf, 1)}">${ratio(t.pf)}</td></tr></tfoot>` : "";
  document.getElementById("daily").innerHTML = th + `<tbody>${tb || `<tr><td colspan="${8 + AB.length}" class="empty-msg">この年の取引はありません</td></tr>`}</tbody>` + tf;
  document.querySelectorAll("#daily tr[data-m]").forEach(tr => tr.onclick = () => { mi = months.indexOf(tr.dataset.m); vmode = "m"; selDay = null; render(); window.scrollTo({top: 0, behavior: "smooth"}); });
  renderPositions(y);
}

document.getElementById("pall").onclick = () => { selDay = null; render(); };
document.getElementById("pwhole").onclick = () => { pWhole = !pWhole; render(); };
document.getElementById("prev").onclick = () => { if (vmode === "y") { if (yi > 0) { yi--; render(); } } else if (mi > 0) { mi--; selDay = null; render(); } };
document.getElementById("next").onclick = () => { if (vmode === "y") { if (yi < years.length - 1) { yi++; render(); } } else if (mi < months.length - 1) { mi++; selDay = null; render(); } };

document.getElementById("meta").innerHTML = `作成 ${D.generated}（${D.tz}）・ 口座通貨 ${D.currency} ・ <a href="https://hamanea.github.io/report.html" target="_blank" rel="noopener" style="color:var(--gold)">成績表の見方 ›</a>`;
document.getElementById("foot").innerHTML =
  "損益はスワップ・手数料を含みます（入出金は含みません）。日付はブローカーのサーバー時間で区切っています。<br>" +
  "買い／売りは決済したポジションの向きです。勝率は、決済まで済んだポジションのうちプラスで閉じた割合です（1 本を何回かに分けて決済したときは 1 本と数えます）。最大含み損は、その日に保有していたポジションの合計含み損のいちばん深い値を、1 分足の高値・安値から計算した目安です。最大含み益は、その日に保有していたポジションの合計含み益のいちばん高い値で、同じく 1 分足から計算した目安です（新しい版の EA から）。<br>" +
  "決済でいちばん下がった額は、決済した損益の累計が山から谷へいちばん下がった額です（含み損は入りません）。ポジションごとの一覧は、決済まで済んだポジションを 1 本ずつ出します（損益はスワップ・手数料こみ）。<br>" +
  "PF（プロフィットファクター）= 総利益 ÷ 総損失。RF（リカバリーファクター）= 純損益 ÷ 最大ドローダウン（その期間で損益の累計が山から谷へいちばん下がった額。日中の含み損も含む目安）。利益が出ていないときは −、損失が 1 度もないときは ∞ です。成績表は過去の取引の記録で、これからの成績を示すものではありません。<br>" +
  "EA は名前で選びます。名前は「✎ 名前を変える」で変えられ、このブラウザが覚えます。ほかの EA と同じ名前にすると、まとめて集計します（まとめたときの最大含み損は、それぞれの合計の目安です）。<br>" +
  "このページは EA の「成績」ボタンを押した時点の内容です。新しい取引を反映するには、もう一度ボタンを押してください。<br>" +
  "画面の見方・言葉の意味は、ホームページの <a href=\"https://hamanea.github.io/report.html\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--gold)\">成績表の見方</a> をご覧ください。";

load(); mi = months.length - 1; yi = years.length - 1; applyColor(); render();

})();
