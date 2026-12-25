// Complete lists taken straight from the Wiki: which katars drop and where,
// what a stage drops, every place one item comes from. A model that reads the
// best few passages leaves entries out, so these questions never reach it.

const all = (...kinds) => kinds;
const swords = all("單手劍", "雙手劍"), spears = all("單手矛", "雙手矛"), axes = all("單手斧", "雙手斧");
const guns = all("手槍", "步槍", "散彈槍"), heads = all("頭部（上）", "頭部（中）", "頭部（下）");
const weapons = all("短劍", ...swords, "拳刃", ...spears, ...axes, "鈍器", "拳套", "法杖", "書", "弓", "樂器", "鞭子", ...guns, "風魔");
// What players call each kind, and the Wiki groups it stands for.
const names = [
  [["拳刃", "拳劍", "katars", "katar"], ["拳刃"]], [["短劍", "匕首", "daggers", "dagger"], ["短劍"]],
  [["單手劍"], ["單手劍"]], [["雙手劍", "大劍", "巨劍"], ["雙手劍"]], [["劍", "swords", "sword"], swords],
  [["單手矛"], ["單手矛"]], [["雙手矛"], ["雙手矛"]], [["長矛", "矛", "spears", "spear"], spears],
  [["單手斧"], ["單手斧"]], [["雙手斧"], ["雙手斧"]], [["斧頭", "斧", "axes", "axe"], axes],
  [["鈍器", "錘子", "鎚子", "槌子", "錘", "鎚", "maces", "mace"], ["鈍器"]], [["拳套", "指虎", "knuckles", "knuckle"], ["拳套"]],
  [["法杖", "魔杖", "權杖", "杖", "staves", "staff", "rod"], ["法杖"]], [["書本", "書", "books", "book"], ["書"]],
  [["弓箭", "弓", "bows", "bow"], ["弓"]], [["樂器", "吉他", "instruments", "instrument"], ["樂器"]], [["鞭子", "鞭", "whips", "whip"], ["鞭子"]],
  [["手槍"], ["手槍"]], [["步槍", "來福槍"], ["步槍"]], [["散彈槍", "霰彈槍"], ["散彈槍"]], [["槍械", "槍", "guns", "gun"], guns],
  [["風魔飛鏢", "風魔", "飛鏢", "手裡劍", "手裏劍", "huuma"], ["風魔"]], [["盾牌", "盾", "shields", "shield"], ["盾牌"]],
  [["頭部（上）", "上段頭飾", "頭上", "頭部上"], [heads[0]]], [["頭部（中）", "中段頭飾", "頭中", "頭部中"], [heads[1]]], [["頭部（下）", "下段頭飾", "頭下", "頭部下"], [heads[2]]],
  [["頭飾", "頭部", "頭盔", "帽子", "headgear"], heads], [["護甲", "鎧甲", "盔甲", "衣服", "armor"], ["護甲"]],
  [["披肩", "披風", "斗篷"], ["披肩"]], [["鞋子", "靴子", "鞋", "shoes"], ["鞋子"]], [["飾品", "首飾", "項鍊", "項鏈", "戒指", "耳環", "accessories", "accessory"], ["飾品"]],
  [["武器", "weapons", "weapon"], weapons], [["裝備", "掉落物", "gear", "equipment"], null],
].flatMap(([words, kinds]) => words.map(word => ({ word, kinds }))).sort((a, b) => b.word.length - a.word.length);

const asks = /哪|怎[麼样樣]|如何|掉|刷|農|取得|獲得|入手|出處|有什麼|有甚麼|清單|列出|所有|全部|\b(?:where|which|list|drops?|get|find)\b/iu;
// Words that only ask. Whatever is left narrows the question.
const plain = /告訴我|請問|想知道|我想要|我想|我要|請|哪一?[裡裏里邊兒些個張關把件]|哪|可以|能夠|打得到|打到|掉落物|掉落|掉寶|取得|獲得|拿到|得到|入手|出處|地點|地圖|關卡|怪物|魔物|什麼|甚麼|怎[麼样樣]|如何|所有|全部|列出|清單|一覽|種類|各種|目前|現在|遊戲|\b(?:where|which|what|can|do|does|i|to|the|a|an|all|list|is|are|get|find|drops?|in|from|of)\b|[在能會要去打刷農掉拿買找有的了呢嗎啊呀吧到是種把件張問？?！!，,。.、~～\s]/giu;

const bare = text => text.replace(/ ?🏮.*$/u, "");
export function dropsOf(text) {
  return text.split("\n").flatMap(line => {
    const match = /^(.+?)(?: T(\d+))? : (.+)$/u.exec(line);
    return match ? match[3].split(/\s*,\s*/u).map(mob => ({ stage: match[1], tier: match[2], mob })) : [];
  });
}
const places = drops => {
  const stages = new Map();
  for (const { stage, tier, mob } of drops) {
    const name = stage + (tier ? ` T${tier}` : "");
    stages.set(name, [...stages.get(name) ?? [], mob.replace(/👑\s*/gu, "頭目 ")]);
  }
  return [...stages].map(([name, mobs]) => `${name}（${[...new Set(mobs)].join("、")}）`).join("、");
};

// Ready-made tables, built with the corpus and named "kind:value" in their words.
const elements = "無|水|地|火|風|毒|神聖|聖|暗影|暗|念|不死", fullElement = name => ({ 無: "無屬性", 聖: "神聖", 暗: "暗影" })[name] ?? name;
const effects = [["爆擊傷害", /[爆暴]擊傷害|[爆暴]傷/u], ["普攻速度", /攻速|普攻速度/u], ["移動速度", /移速|跑速|移動速度|跑得?快/u], ["冷卻縮減", /冷卻|\bcd\b|急速/iu], ["雙重詠唱", /雙重詠唱|雙詠/u],
  ["對頭目與不死族傷害", /(?:對|打)(?:頭目|王|boss|mvp|不死)/iu], ["對頭目與菁英傷害", /(?:對|打)(?:頭目|王|boss|mvp|菁英)/iu], ["受到傷害", /減傷|受到(?:的)?傷害/u], ["HP/秒", /回血|回復|hp ?\/ ?秒/iu],
  ["最大 HP", /最大 ?hp|血量|生命|(?<![a-z])hp(?! ?\/)/iu], ["爆擊", /[爆暴]擊(?!傷)|爆率(?!高)|\bcrit/iu], ["迴避", /迴避|閃避|flee/iu], ["護甲", /護甲值|防禦|減傷|\bdef\b|加護甲/iu], ["範圍", /範圍/u], ["投射物", /投射物/u],
  ["金幣", /金幣|zeny/iu], ["物理傷害", /物理傷害/u], ...["STR", "AGI", "VIT", "INT", "DEX", "LUK"].map(name => [name, new RegExp(`(?<![a-z])${name}(?![a-z])`, "iu")]), ["傷害", /(?<![爆暴]擊|受到的?|物理)傷害|增傷/u]];

export function createGuideLists(corpus, jobNames = [], jobLines = []) {
  const byWord = new Map();
  for (const doc of corpus.docs) for (const word of doc.words ?? []) byWord.set(word, [...byWord.get(word) ?? [], doc]);
  const stageNames = [...byWord.keys()].filter(word => word.startsWith("時程:") || word.startsWith("掉落率:")).map(word => word.slice(word.indexOf(":") + 1));

  // Tables that answer a question about a whole kind of thing: what is weak to
  // fire, which cards add STR, what a job can wield, when bosses appear.
  function tables(question) {
    const text = question.normalize("NFKC"), found = [], add = (...words) => found.push(...words.flatMap(word => byWord.get(word) ?? []));
    const element = new RegExp(`(?:怕|剋|克制?|弱點(?:是|為|屬性)*|打)\\s*(${elements})(?!${"[\\p{Script=Han}]*卡片"})(?=屬|系|的|怪|魔|$|[?？])|(${elements})(?:屬性|屬|系)`, "u").exec(text);
    if (element && /怪|魔物|頭目|王|誰|哪|什麼|打|剋|弱/u.test(text)) {
      const name = fullElement(element[1] ?? element[2]);
      if (/怕|剋|弱點|打/u.test(text) || !/屬性的?(?:怪|魔物|頭目|王)/u.test(text)) add(`弱點:${name}`);
      if (!/怕|弱點/u.test(text)) add(`屬性:${name}`);
    }
    if (/相剋|屬性.{0,4}(?:剋|怕|弱點|打)|(?:剋|怕|弱點).{0,4}屬性|怕什麼屬/u.test(text)) add("相剋:");
    if (/最(?:高|大|多|強|好|厚|硬|肥)|排行|排名|前幾/u.test(text)) {
      if (/經驗|exp/iu.test(text)) add("排行:經驗");
      if (/血|hp|生命|厚|硬/iu.test(text) && /王|頭目|boss|mvp|怪|魔物/iu.test(text)) add("排行:血量");
      if (/攻擊|(?<!m)atk|武器/iu.test(text) && !/魔法|matk/iu.test(text)) add("排行:ATK");
      if (/魔法攻擊|魔攻|matk/iu.test(text)) add("排行:MATK");
      if (/防禦|def/iu.test(text)) add("排行:DEF");
    }
    const race = /(無形|不死|動物|植物|昆蟲|魚貝|惡魔|人形|天使|龍)族?(?:系|型|族|種族)/u.exec(text)?.[1];
    if (race) add(`種族:${race === "龍" ? "龍族" : race}`);
    const size = /([大中小]型)(?:的)?(?:怪|魔物|頭目)/u.exec(text)?.[1];
    if (size) add(`體型:${size}`);

    const nouns = [["卡片", /卡/u], ["裝備", /裝備|配裝|武器|飾品|防具|護甲|鞋|披肩|盾|頭飾|穿|戴/u], ["寵物", /寵物|寵|蛋/u]].filter(([, pattern]) => pattern.test(text)).map(([noun]) => noun);
    if (/加|增|提高|提升|堆|疊|流|配裝|哪|什麼|推薦|有沒有|\+/u.test(text)) {
      const wanted = effects.filter(([, pattern]) => pattern.test(text)).map(([effect]) => effect);
      // "How much damage" is not about gear.
      if (wanted.length && (nouns.length || /堆|疊|加[^入油]|提高|提升/u.test(text) && !wanted.includes("傷害")))
        for (const effect of wanted.slice(0, 3)) for (const noun of nouns.length && !/流|配裝/u.test(text) ? nouns : ["裝備", "卡片", "寵物"]) add(`${noun}:${effect}`);
    }
    const compact = text.replace(/\s/gu, ""), named = [...new Set(stageNames)].filter(stage => compact.includes(stage.replace(/\s/gu, "")));
    const stages = named.length ? named : /古城(?!騎士團|監獄)/u.test(compact) ? ["克雷斯特漢姆古城"] : [...new Set(stageNames)].filter(stage => compact.includes(stage.replace(/\s|\d+ ?樓|地下\d樓?/gu, "")));
    // "古城騎士團" is a place, not a knight.
    const job = jobNames.find(name => text.includes(name) && !stages.some(stage => stage.includes(name)));
    if (job && /裝備|武器|穿|拿|帶|能用|可以用/u.test(text)) add(`職業:${(jobLines.find(line => line.includes(job)) ?? [job]).slice(0, 2).findLast((name, i, line) => name === job || i === 1 && line[0] !== job) ?? job}`);

    for (const stage of stages.slice(0, 2)) {
      if (/多久|幾分|時程|出怪|刷怪|時間|什麼時候|何時|第幾|密度|幾隻|數量/u.test(text)) add(`時程:${stage}`);
      if (/掉[寶落]?率|機率|幾 ?%|爆率|掉|刷|農|值得|好裝/u.test(text)) add(`掉落率:${stage}`);
    }
    if (/普通(?!攻擊)|優良|稀有|史詩|傳說|聖物|品質/u.test(text) && /機率|幾 ?%|掉|刷|多少|哪|容易|率/u.test(text) && !/詞綴|升級卡|強化卡/u.test(text)) { if (/古城(?!騎士團|監獄)/u.test(compact)) add("品質:古城"); add("品質:"); }
    const chosen = [...new Set(found)];
    let length = 0;
    return chosen.filter(doc => (length += doc.text.length) <= 9000);
  }

  const items = [], shop = [];
  for (const doc of corpus.docs) {
    // An item named like its group ("弓") has no group in its path.
    if (["equip", "cards"].includes(doc.section) && doc.key) {
      const [, first = doc.title, second = first === "武器" && doc.section === "equip" ? doc.title : first] = doc.path;
      const drops = dropsOf(doc.text);
      if (drops.length) items.push({ doc, kind: second, drops });
    } else if (doc.section === "collection" && doc.path.length) shop.push({ doc, kind: doc.path[1] ?? doc.title });
  }
  const stages = [...new Set(items.flatMap(({ drops }) => drops.map(drop => drop.stage)))];
  const titles = [...new Set([...items, ...shop].map(({ doc }) => bare(doc.title)))].sort((a, b) => b.length - a.length);

  // What the question names: one item, or a kind of gear or card.
  function subject(question) {
    let text = question.normalize("NFKC").toLowerCase().replaceAll("(", "（").replaceAll(")", "）");
    const title = titles.find(title => title.length > 1 && text.includes(title.toLowerCase()));
    // "弓箭手" is a job, not a bow.
    const placed = stages.filter(stage => text.replace(/\s/gu, "").includes(stage.replace(/\s/gu, "").toLowerCase()));
    if (!title) for (const name of jobNames) if (!placed.some(stage => stage.includes(name))) text = text.replaceAll(name, ` ${"職".repeat(2)} `);
    const group = names.find(({ word }) => /^[a-z]/.test(word) ? new RegExp(`\\b${word}\\b`).test(text) : text.includes(word));
    if (title && (!group || title.length > group.word.length)) return { title, rest: text.replace(title.toLowerCase(), " ") };
    const card = /卡片|卡/u.exec(text)?.[0];
    if (!group && !card) return null;
    const rest = (group ? text.replace(group.word, " ") : text).replace(card ?? " ", " ");
    return { word: group?.word, kinds: group?.kinds ?? null, card: !!card, rest };
  }
  const groupLink = (section, title, doc) => ({ id: `${section}:list-${title}`, section, title, path: doc.path.slice(0, 1), key: doc.key, entry: doc.entry, text: "" });
  // "波利 0.09%、…" from the item's own passages.
  const oddsOf = doc => new Map(corpus.docs.filter(({ section, key }) => section === doc.section && key === doc.key).flatMap(({ text }) =>
    [...text.matchAll(/^掉落率(?:（[^）]*）)?：(.+)。$/gmu)].flatMap(([, list]) => list.replace(/（[^）]*）/gu, "").split("、").map(part => /^(.+) ([\d.]+%)$/u.exec(part)?.slice(1)).filter(Boolean))));
  const entryLink = ({ doc: { id, section, title, path, key, entry, text } }) => ({ id, section, title, path, ...(key ? { key } : {}), entry, text });

  function list(question) {
    if (!asks.test(question)) return null;
    const found = subject(question);
    if (!found) return /掉|\bdrops?\b/iu.test(question) ? stageDrops(question) : null;
    const rest = found.rest.replace(plain, "");
    const where = rest.length > 1 ? stages.filter(stage => stage.replace(/\s/gu, "").toLowerCase().includes(rest)) : [];
    if (rest && !where.length) return null;
    const inPlace = item => !where.length ? item : { ...item, drops: item.drops.filter(drop => where.includes(drop.stage)) };
    const blocks = [], sources = [];
    const link = source => { const at = sources.findIndex(({ id }) => id === source.id); return at >= 0 ? at : sources.push(source) - 1; };
    const place = where.length ? where.length === 1 ? where[0] : `${where[0]}等 ${where.length} 個關卡` : "";

    if (found.title) {
      const rows = items.filter(({ doc }) => bare(doc.title) === found.title).map(inPlace).filter(({ drops }) => drops.length);
      const sold = shop.filter(({ doc }) => doc.title === found.title);
      if (!rows.length && (where.length || !sold.length)) return null;
      for (const [i, row] of rows.entries()) blocks.push({ title: i || rows.length > 1 ? row.doc.title.replace(/ ?🏮 ?/u, "・") : "", text: `${row.doc.title.replace(/ ?🏮 ?/u, "・")}的掉落地點共 ${new Set(row.drops.map(drop => drop.stage)).size} 處：`,
        items: [...new Set(row.drops.map(drop => drop.stage))].map(stage => places(row.drops.filter(drop => drop.stage === stage).map(drop => {
          const rate = oddsOf(row.doc).get(drop.mob.replace(/👑\s*/gu, "").trim());
          return rate ? { ...drop, mob: `${drop.mob} ${rate}` } : drop;
        }))), sources: [link(entryLink(row))] });
      if (sold.length && !where.length) blocks.push({ title: rows.length ? "也能購買" : "", text: `${found.title}可在廣場武器商人的收藏商店用卡普拉點數購買，為第 1 階普通品質。`, items: [], sources: sold.map(row => link(entryLink(row))) });
      return { blocks, sources };
    }

    // A weapon card fits any weapon.
    const kinds = found.card ? found.kinds?.some(kind => weapons.includes(kind)) ? ["武器"] : found.kinds?.some(kind => heads.includes(kind)) ? null : found.kinds : found.kinds;
    const headCards = found.card && found.kinds?.some(kind => heads.includes(kind));
    if (!where.length && !kinds && !headCards) return null; // Every item of the game is not an answer.
    const section = found.card ? "cards" : "equip";
    const matching = items.filter(({ doc, kind }) => doc.section === section && (headCards ? /頭/u.test(kind) : !kinds || kinds.includes(kind))).map(inPlace).filter(({ drops }) => drops.length);
    const sold = found.card || where.length ? [] : shop.filter(({ doc, kind }) => kinds.includes(kind) || kinds.length === 1 && doc.title.includes(kinds[0]));
    if (!matching.length && !sold.length) return null;
    const groups = Map.groupBy(matching, ({ kind }) => kind), noun = found.card ? "卡片" : "裝備", unit = found.card ? "張" : "件";
    // Past this many, names are easier to scan than every place at once.
    const brief = matching.length > 40;
    for (const [kind, rows] of groups) {
      const name = found.card ? `${kind}卡片` : kind, single = groups.size === 1;
      const text = `${place ? `${place}掉落的` : "會從關卡掉落的"}${name}共 ${rows.length} ${unit}${brief ? "：" + rows.map(({ doc }) => doc.title.replace(/ ?🏮 ?/u, "・")).join("、") + "。" : "："}`;
      blocks.push({ title: single ? "" : name, text, items: brief ? [] : rows.map(({ doc, drops }) => `${doc.title.replace(/ ?🏮 ?/u, "・")}：${found.card ? doc.text.split("\n")[0].replace(/。$/u, "") + "。" : ""}${where.length === 1 ? places(drops).replace(/^.*?（(.*)）$/u, "$1") : places(drops)}`),
        sources: single && rows.length <= 8 ? rows.map(row => link(entryLink(row))) : [link(groupLink(section, `全部${name}`, rows[0].doc))] });
    }
    if (brief) blocks.push({ title: "", text: `想知道掉落地點，請再問其中一${unit}，或只問一個部位。`, items: [], sources: [blocks[0].sources[0]] });
    if (sold.length) blocks.push({ title: "收藏商店", text: `另有 ${sold.length} 件不會掉落，在廣場武器商人的收藏商店用卡普拉點數購買，都是第 1 階普通品質：`,
      items: sold.map(({ doc }) => `${doc.title}：${doc.text}`), sources: [link(groupLink("collection", "收藏商店專屬", { path: ["收藏商店專屬"], key: undefined, entry: "收藏商店專屬" }))] });
    return { blocks, sources };
  }

  // "燈籠節掉什麼": gear and cards together.
  function stageDrops(question) {
    const parts = ["裝備", "卡片"].map(kind => list(`${question} ${kind}`)).filter(Boolean);
    if (!parts.length) return null;
    const sources = parts.flatMap(part => part.sources);
    return { sources, blocks: parts.flatMap((part, i) => part.blocks.map(block => ({ ...block, sources: block.sources.map(index => index + (i ? parts[0].sources.length : 0)) }))) };
  }

  // The whole group as evidence when a question asks for more than a list.
  function group(question) {
    const found = (asks.test(question) || /最|推薦|適合|多少|比較|好用/u.test(question)) && subject(question);
    if (!found || !found.kinds || found.card || found.word.length < 2 && !/^(?:[打刷農掉拿找買用的把有哪跟和與或還比]|$)/u.test(found.rest.trim()) && !/[的把支本件個張款] /u.test(found.rest)) return [];
    // "杖跟弓哪個好" compares two kinds.
    const other = /[跟和與或比]/u.test(found.rest) ? subject(found.rest)?.kinds ?? [] : [];
    const rows = items.filter(({ doc, kind }) => doc.section === "equip" && [...found.kinds, ...other].includes(kind));
    return rows.length <= 30 ? rows.map(({ doc }) => doc) : [];
  }

  // Places an answer left out: for the whole kind of gear asked about, or else for the items it cites.
  function missing(question, answer, sources) {
    if (!/哪[裡裏里邊兒]|在哪|掉(?!寶率|落率|級)|出處|入手|取得|獲得|\b(?:where|drops?)\b/iu.test(question)) return null;
    const asked = group(question), complete = asked.every(({ title, text }) => answer.includes(bare(title)) && dropsOf(text).every(({ stage }) => answer.includes(stage)));
    if (asked.length && asked.length <= 15) {
      if (complete) return null;
      const linked = asked.filter(({ id }) => !sources.some(source => source.id === id)), all = [...sources, ...linked.map(doc => entryLink({ doc }))];
      return { sources: all, block: { title: "完整掉落地點", text: "", items: asked.map(({ title, text }) => `${title.replace(/ ?🏮 ?/u, "・")}：${places(dropsOf(text))}`),
        sources: asked.map(({ id }) => all.findIndex(source => source.id === id)) } };
    }
    const rows = sources.map((source, index) => ({ index, title: source.title, drops: ["equip", "cards"].includes(source.section) ? dropsOf(source.text ?? "") : [] }))
      .filter(({ title, drops }) => drops.length && answer.includes(bare(title)) && drops.some(({ stage }) => !answer.includes(stage)));
    return rows.length ? { sources, block: { title: "完整掉落地點", text: "", items: rows.map(({ title, drops }) => `${title.replace(/ ?🏮 ?/u, "・")}：${places(drops)}`), sources: rows.map(({ index }) => index) } } : null;
  }
  return { list, group, missing, tables };
}
