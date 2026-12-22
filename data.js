// 植物なかま分けの問題を作る（ブラウザと node の両方で使う）。
// 中身は、大阪府教育委員会の中学1年理科の解答プリント「7 植物のなかま」（確認・補充・発展）と「6 生物の観察，植物の体のつくりと働き①」（下の SRC）で確かめたことだけ（2026-11-17 に読んだ）。
// 扱うのは「この植物はどのなかまか」（単子葉類・双子葉類・裸子植物・シダ植物・コケ植物）と「種子のでき方・ふえ方」だけ。
// ほかのゲーム（もう1つのなかま分け・外来生物みわけ・岩石）とは重ねない。
// 1問は、植物の名前と様子を見て、なかまを選ぶ。正解したら2段目「種子は？」を選ぶ。
// 選び肢は、ほかの4つのなかまから選ぶ（やさしいは3つ、ふつう・むずかしいは4つ）。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const OSAKA = (n) => "https://www.pref.osaka.lg.jp/documents/25642/" + n + ".pdf";

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    kaku: ["大阪府教育委員会「中学1年理科 7 植物のなかま」確認プリント（解答）", OSAKA("nakama_kakunin_kai_01")],
    hoju: ["大阪府教育委員会「中学1年理科 7 植物のなかま」補充プリント（解答）", OSAKA("nakama_hoju_kai_01")],
    hatu: ["大阪府教育委員会「中学1年理科 7 植物のなかま」発展プリント（解答）", OSAKA("nakama_hatten_kai_01")],
    tsukuri: ["大阪府教育委員会「中学1年理科 6 植物の体のつくりと働き①」確認プリント（解答）", OSAKA("kansatutukuri_kakunin_kai_01")],
  };

  // 答えになる5つのなかま
  const CLASSES = ["単子葉類", "双子葉類", "裸子植物", "シダ植物", "コケ植物"];

  // 2段目「種子は？」の3つ。確認プリント（胚珠が子房に包まれている被子植物・胚珠がむき出しの裸子植物・胞子でふえるシダとコケ）
  const GROUPS = {
    hi: { name: "胚珠が子房の中", sub: "被子植物。種子でふえる" },
    ra: { name: "胚珠がむき出し", sub: "裸子植物。種子でふえる" },
    ho: { name: "種子をつくらない", sub: "胞子でふえる" },
  };
  // もう1つの分け方（維管束）。確認プリント「シダ植物…維管束があり」「コケ植物…維管束がなく」。「なぜ」に出す
  const CATS = { kan: "維管束がある", nai: "維管束がない" };
  // なかまごとの決まり。答えと2段目・維管束はこの表で決まる（qa/run.mjs が別に持った表でも確かめる）
  const RULE = {
    "単子葉類": { grp: "hi", cat: "kan", key: "被子植物で、子葉は1枚、根はひげ根、葉脈は平行脈です。" },
    "双子葉類": { grp: "hi", cat: "kan", key: "被子植物で、子葉は2枚、根は主根と側根、葉脈は網状脈です。" },
    "裸子植物": { grp: "ra", cat: "kan", key: "種子植物で、胚珠がむき出しになっています。花弁はありません。" },
    "シダ植物": { grp: "ho", cat: "kan", key: "花は咲かず、胞子でふえます。維管束があり、根・茎・葉の区別があります。" },
    "コケ植物": { grp: "ho", cat: "nai", key: "胞子でふえます。維管束がなく、根・茎・葉の区別がありません。" },
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = ["野原で", "校庭で", "植物園で", "理科の授業で", "図鑑で"];

  // どのなかまかを当てる問題。ans：答え、sit：植物の言い方。選び肢は、ほかの4つのなかまから（やさしいは2つ、ふつう・むずかしいは3つ）
  function which(ans, sit) {
    const near = CLASSES.filter((c) => c !== ans);
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), mi = ri(R, 0, MEDIA.length - 1);
      const n = lv === 0 ? 2 : 3, ds = pickN(R, near, n);
      const q = sit[si] + "　この植物は、どのなかま？";
      return { type: "act", media: MEDIA[mi], q, opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${mi}` };
    };
  }
  function K(id, lv, ans, name, src, look, why, sit) {
    const r = RULE[ans];
    return { id, lv, grp: r.grp, cat: r.cat, ans, name, src, look, key: r.key, why, make: which(ans, sit) };
  }

  const KINDS = [
    // ---- やさしい ----
    K("ine", 0, "単子葉類", "イネ", ["kaku"], "米がとれる植物です。子葉の数と葉脈に注目。",
      "イネは単子葉類です（確認プリント「ツユクサ，イネは単子葉類である」）。子葉は1枚、葉脈は平行脈です。",
      ["イネ。田んぼで育ち、米がとれる。", "イネ。葉脈は平行にならんでいる。", "イネ。根はひげ根。", "イネ。芽を出したときの子葉は1枚。", "イネ。花をさかせ、種子でふえる。"]),
    K("tsuyukusa", 0, "単子葉類", "ツユクサ", ["kaku"], "道ばたで見かける青い花の植物です。",
      "ツユクサは単子葉類です（確認プリント「ツユクサ，イネは単子葉類である」）。子葉は1枚、根はひげ根です。",
      ["ツユクサ。青い花をさかせる。葉脈は平行脈。", "ツユクサ。根はひげ根。", "ツユクサ。芽を出したときの子葉は1枚。", "ツユクサ。茎の維管束は散らばっている。", "道ばたのツユクサ。花をさかせ、種子でふえる。"]),
    K("aburana", 0, "双子葉類", "アブラナ", ["kaku"], "黄色い花の植物です。花弁は1枚ずつ離れています。",
      "アブラナは双子葉類の離弁花類です（確認プリント「アブラナ，サクラは花弁が離れているので，離弁花類」）。",
      ["アブラナ。黄色い花の花弁が1枚ずつ離れている。", "アブラナ。葉脈は網目状の網状脈。", "アブラナ。根は主根と側根。", "アブラナ。芽を出したときの子葉は2枚。", "畑のアブラナ。胚珠は子房の中にある。"]),
    K("sakura", 0, "双子葉類", "サクラ", ["kaku"], "春に花をさかせる木です。花弁は離れています。",
      "サクラは双子葉類の離弁花類です（確認プリント「アブラナ，サクラは花弁が離れているので，離弁花類」）。",
      ["サクラ。春にさく花の花弁が1枚ずつ離れている。", "サクラ。葉脈は網目状の網状脈。", "サクラの木。胚珠は子房の中にある。", "サクラ。花がさいたあと、種子ができる。", "校庭のサクラ。子葉は2枚のなかま。"]),
    K("sugigoke", 0, "コケ植物", "スギゴケ", ["kaku"], "しめった所に生える、小さな植物です。",
      "スギゴケはコケ植物です（確認プリント「コケ植物のなかまであるスギゴケ」）。胞子でふえ、根・茎・葉の区別がありません。",
      ["スギゴケ。しめった地面をおおう小さな植物。胞子でふえる。", "スギゴケ。体に維管束がない。", "スギゴケ。根・茎・葉の区別がない。", "スギゴケ。花はさかず、種子もつくらない。", "庭のスギゴケ。葉緑体があり光合成をする。"]),
    // ---- ふつう ----
    K("nazuna", 1, "双子葉類", "ナズナ", ["hoju", "kaku"], "春の野原の小さな白い花です。胚珠はどこにあるでしょう。",
      "ナズナは被子植物です（補充プリント「エのナズナ 被子植物」）。葉脈は網状脈で、双子葉類のなかまです。",
      ["ナズナ。春の野原に、小さな白い花をさかせる。", "ナズナ。胚珠は子房の中にある。", "ナズナ。葉脈は網目状。", "ナズナ。根は主根と側根。", "ナズナ。花をさかせ、種子でふえる。"]),
    K("tsutsuji", 1, "双子葉類", "ツツジ", ["hoju", "kaku"], "花弁がつながった花をさかせる木です。",
      "ツツジは被子植物です（補充プリント「ウのツツジ 被子植物」）。双子葉類の、花弁がつながった合弁花類です。",
      ["ツツジ。花弁がつながった花をさかせる。", "ツツジ。胚珠は子房の中にある。", "公園のツツジ。葉脈は網目状。", "ツツジ。花をさかせ、種子でふえる。", "ツツジ。子葉が2枚のなかま。"]),
    K("sugi", 1, "裸子植物", "スギ", ["kaku", "tsukuri"], "まっすぐ高くのびる木です。胚珠に注目。",
      "スギは裸子植物です（確認プリント「スギ，イチョウは胚珠がむき出しになっている裸子植物」）。",
      ["スギ。胚珠がむき出しになっている。", "スギ。高くまっすぐのびる木。花弁のない花をつける。", "スギ。子房がなく、胚珠がむき出し。", "スギの林。種子でふえる。", "スギ。雌花のりん片に、胚珠がむき出しについている。"]),
    K("zenmai", 1, "シダ植物", "ゼンマイ", ["kaku", "hoju"], "花をさかせない植物です。何でふえるでしょう。",
      "ゼンマイはシダ植物です（確認プリント「シダ植物のなかまであるゼンマイは胞子でふえる」）。",
      ["ゼンマイ。花はさかず、胞子でふえる。", "ゼンマイ。根・茎・葉の区別がある。", "ゼンマイ。体に維管束がある。", "山のゼンマイ。種子はできない。", "ゼンマイ。花をさかせない。"]),
    K("zenigoke", 1, "コケ植物", "ゼニゴケ", ["hoju", "kaku"], "地面に平たく広がる植物です。雄株と雌株があります。",
      "ゼニゴケはコケ植物です（補充プリント「ゼニゴケはコケ植物で，種子をつくらず胞子でふえる」）。雌株に胞子ができます。",
      ["ゼニゴケ。雄株と雌株があり、雌株に胞子ができる。", "ゼニゴケ。種子をつくらず胞子でふえる。", "ゼニゴケ。根・茎・葉の区別がない。", "ゼニゴケ。体に維管束がない。", "しめった地面に平たく広がるゼニゴケ。"]),
    // ---- むずかしい ----
    K("icho", 2, "裸子植物", "イチョウ", ["kaku", "tsukuri"], "秋に葉が黄色くなる木です。花弁はあるでしょうか。",
      "イチョウは裸子植物です（確認プリント「スギ，イチョウは胚珠がむき出しになっている裸子植物」）。花弁はありません。",
      ["イチョウ。秋に葉が黄色くなる木。", "イチョウ。胚珠がむき出しになっている。", "イチョウの並木。花弁のない花をつける。", "イチョウ。種子でふえる。", "イチョウ。子房がない。"]),
    K("sotetsu", 2, "裸子植物", "ソテツ", ["hoju"], "葉が大きく広がる木です。シダのようにも見えますが……。",
      "ソテツは裸子植物です（補充プリント「アのソテツ 裸子植物」）。シダ植物とちがい、種子でふえます。",
      ["ソテツ。シダのような葉をした木。", "ソテツ。胚珠がむき出しになっている。", "ソテツ。種子でふえる。", "庭のソテツ。子房がない。", "ソテツ。花弁のない花をつける。"]),
    K("sugina", 2, "シダ植物", "スギナ", ["hoju", "kaku"], "春の「つくし」はスギナのなかまです。種子はできるでしょうか。",
      "スギナ（つくし）はシダ植物です（補充プリント「イのスギナはシダ植物である」）。花は咲かず、種子はできません。",
      ["スギナ（つくし）。春に、つくしが土から出てくる。", "スギナ。花は咲かず、種子はできない。", "スギナ。胞子でふえる。", "スギナ。根・茎・葉の区別があり、維管束もある。", "スギナ。名前に「スギ」とつくが、木ではない。"]),
    K("katabami", 2, "双子葉類", "カタバミ", ["hatu"], "道ばたの小さな植物です。葉脈と花弁に注目。",
      "カタバミは被子植物の双子葉類の離弁花類です（発展プリント）。葉脈は網状脈、花弁はつながっていません。",
      ["カタバミ。葉は網状脈で、花弁はつながっていない。", "カタバミ。胚珠は子房の中にある。", "道ばたのカタバミ。葉脈は網目状。", "カタバミ。花弁が1枚ずつ離れている。", "カタバミ。花をさかせ、種子でふえる。"]),
    K("inuwarabi", 2, "シダ植物", "イヌワラビ", ["hoju", "kaku"], "日かげに生える、花をさかせない植物です。",
      "イヌワラビはシダ植物です（補充プリント「イヌワラビのなかま」）。胞子でふえ、根・茎・葉の区別があります。",
      ["イヌワラビ。花をさかせず、胞子でふえる。", "イヌワラビ。根・茎・葉の区別がある。", "イヌワラビ。体に維管束がある。", "日かげのイヌワラビ。種子はできない。", "イヌワラビ。花はさかず、胞子をつくる。"]),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "ine|2026-11-18:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = BY[kind];
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, cat: k.cat, src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から：上級の種類は前の日と重ならないよう回して選ぶ（2026-12-22 上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  // 今日の5問（やさしい2・ふつう2・むずかしい1）。種類は重ねない
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2).filter((x) => !hardWin(date).includes(x)) : kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級の3問（むずかしい中心・今日の5問のむずかしいとは別の種類）
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const SNK = { KINDS, BY, GROUPS, CATS, RULE, LV, SRC, CLASSES, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = SNK; else root.SNK = SNK;
})(typeof self !== "undefined" ? self : this);
