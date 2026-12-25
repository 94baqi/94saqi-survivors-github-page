// The numbers the Wiki does not print: drop rates, monster and gear stats, skill
// cooldowns, spawn times, update notes and the modes without a chapter.
// Everything is read from the game's own tables and functions, never typed in.
import { readFile } from "node:fs/promises";

const game = new URL("../ro-survivors-frontend-2026-12-02/", import.meta.url);

// Runs inside the game's bundle, which is why it may use the bundle's names.
// facts: lines added to a Wiki passage, by "chapter:key". docs: passages of their own.
/* global Ri sK eK o8 expeditionBossHpTags Ae Zt We pt Xe jr qi dg $n It we Ue Is d S kt jt uu kn ig ry un wn n8 e8 _u t8 TL Vo Jd ua _e La kl Dr An ej xn pV isRaidStage stageEnemyDefinition */
export function gameData() {
  const facts = {}, docs = [];
  const fact = (id, ...lines) => { for (const line of lines) if (line) (facts[id] ??= []).push(line); };
  const plain = text => String(text).replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const round = (n, digits) => String(Number(n.toFixed(digits)));
  const percent = n => (n >= .1 ? round(n * 100, 1) : n >= .01 ? round(n * 100, 2) : round(n * 100, 3)) + "%";
  const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
  const stages = We.filter(stage => stage.map && !stage.storyOnly && pt[stage.id]), stageName = stage => d(stage.name);
  const inStage = stage => [...new Set([...stage.monsters, ...(pt[stage.id].waves ?? []).flatMap(wave => wave.pool), ...pt[stage.id].bosses.map(boss => boss.id),
    pt[stage.id].rareMob?.id, pt[stage.id].rare?.id])].filter(id => Xe[id]);
  // Several versions of an item can share a name and a Wiki entry. Festival versions have their own.
  const label = id => kt(id) + (Ae[id].season ? " 🏮" : "");
  const homes = new Map();
  for (const stage of stages) for (const id of inStage(stage)) homes.set(id, [...homes.get(id) ?? [], stage]);

  // The roll in dropEnemyGear, with every difficulty slider at its lowest (Dr = 1).
  function gearOdds(id) {
    // Anything the Wiki keeps quiet about stays that way.
    const table = (qi[id] ?? []).every(row => eK().has(row.id)) ? qi[id] ?? [] : [], def = Xe[id];
    if (!table.length) return null;
    const byName = Map.groupBy(table, row => label(row.id));
    if (!def.boss) return { rolls: 0, items: [...byName].map(([name, rows]) => [name, 1 - rows.reduce((none, row) => none * (1 - Math.min(1, ry(row.id, row.rate, false) * 2)), 1)]) };
    const weights = table.map(row => [row.id, ry(row.id, row.rate, true)]), sum = weights.reduce((total, [, weight]) => total + weight, 0);
    const chance = def.gearRollChance ?? 1 - weights.reduce((none, [, weight]) => none * (1 - Math.min(1, weight)), 1), rolls = Math.max(1, def.lootRolls ?? 1);
    return { rolls, any: 1 - (1 - chance) ** rolls, items: [...byName].map(([name, rows]) => [name, 1 - (1 - chance * rows.reduce((total, row) => total + ry(row.id, row.rate, true), 0) / sum) ** rolls]) };
  }
  if (Dr(An) !== 1) throw Error("The default difficulty changes drop rates");

  const drops = new Map(); // item name -> [[monster, chance]]
  for (const [id, places] of homes) {
    const def = Xe[id], odds = gearOdds(id), lines = [];
    lines.push([!def.boss && `基礎 HP ${def.hp.toLocaleString("en-US")}`, `基礎攻擊 ${def.damage}`, def.speed ? `移動速度 ${def.speed}` : "不會移動", `基礎經驗 ${def.exp.toLocaleString("en-US")}`,
      def.ranged && "遠程攻擊", def.flee && "會逃跑"].filter(Boolean).join("；") + "。難度與局內時間會再調整。");
    if (odds) {
      for (const [item, chance] of odds.items) drops.set(item, [...drops.get(item) ?? [], [id, chance]]);
      lines.push(`裝備掉落率（每次擊殺，難度滑桿最低）：${odds.items.map(([item, chance]) => `${item} ${percent(chance)}`).join("、")}。` +
        (def.boss ? `至少掉一件 ${percent(odds.any)}，最多 ${odds.rolls} 件。` : ""));
    }
    const festival = places.every(stage => stage.season), pet = $n[id];
    if (dg[id] && !(def.boss && festival)) lines.push(`卡片掉落率：${jt(dg[id])} ${percent(def.boss ? kl.boss : kl.mob)}${def.boss ? "（簡單模式不掉）" : "（簡單模式減半）"}。`);
    if (pet && !pet.from && !pet.secret && !pet.canDrop) lines.push(`寵物蛋掉落率：${percent(pet.fixedEggChance ?? un(!!def.boss))}。`);
    for (const stage of places) {
      const rare = pt[stage.id].rareMob;
      if (rare?.id === id) lines.push(`${stageName(stage)}的稀有魔物：${clock(rare.t)} 有 ${percent(rare.chance)} 機率出現。`);
    }
    fact(`monsters:${id}`, ...lines);
  }

  for (const [id, places] of homes) {
    const card = dg[id], boss = !!Xe[id].boss;
    if (sK().has(card) && !(boss && places.every(stage => stage.season))) fact(`cards:${card}`, `掉落率：${uu(id)} ${percent(boss ? kl.boss : kl.mob)}${boss ? "（簡單模式不掉）" : "（簡單模式減半）"}。`);
  }

  const tiersOf = id => [...new Set((drops.get(label(id)) ?? []).flatMap(([monster]) => homes.get(monster).map(stage => stage.tier)))].sort();
  const jobName = id => d(_e(id).name);
  const usable = item => {
    const jobs = TL(item);
    if (!jobs?.length) return "所有職業";
    const names = new Set(jobs), first = jobs.filter(id => !_e(id).base);
    return first.length ? [...first.map(id => jobName(id)), ...jobs.filter(id => _e(id).base && !names.has(_e(id).base)).map(jobName)].join("、") + (jobs.some(id => names.has(_e(id).base)) ? "（含其二轉與進階）" : "") : jobs.map(jobName).join("、") + "（含其進階）";
  };
  const gear = Object.values(Ae).filter(item => !item.starter && drops.has(label(item.id)) && eK().has(item.id));
  for (const item of gear) {
    const slots = [0, 1, 2, 3, 4, 5].map(quality => ig(item.id, quality) ?? 0);
    fact(`equip:${item.id}`,
      item.bonuses.length && `固有加成（每一件都有）：${wn(item.bonuses).map(plain).join("、")}。`,
      `可用職業：${usable(item)}${item.gender ? `，限${item.gender === "m" ? "男性" : "女性"}` : ""}。${item.slot === "weapon" ? Vo(item) ? "雙手武器，不能裝備盾牌。" : "單手武器。" : ""}`,
      `依品質的卡片孔：${slots.some(Boolean) ? slots.map((n, quality) => `${Ue[quality].name} ${n}`).join("、") : "無"}。`,
      ...tiersOf(item.id).map(tier => {
        const [low, high] = [0, 4].map(quality => kn({ itemId: item.id, tier, quality, refine: 0 }));
        const values = [["atk", "ATK"], ["matk", "MATK"], ["def", "DEF"]].filter(([key]) => high[key]).map(([key, name]) => `${name} ${low[key]}${high[key] !== low[key] ? `（普通）到 ${high[key]}（傳說）` : ""}`);
        return values.length && `T${tier} 基礎能力（未精煉）：${values.join("、")}。`;
      }),
      `掉落率（每次擊殺，難度滑桿最低）：${drops.get(label(item.id)).sort((a, b) => b[1] - a[1]).map(([monster, chance]) => `${uu(monster)} ${percent(chance)}`).join("、")}。`);
  }

  // What the in-game skill panel shows for a skill that has just been learned.
  const amount = (effect, value) => effect.fmt === "pct" ? round(value * 100, 1) + "%" : effect.fmt === "s" ? round(value, 1) + " 秒" : round(value, 1);
  const skills = {};
  for (const [id, skill] of Object.entries(we)) {
    const parts = [], needs = [skill.needsShield && "盾牌", skill.weapons && skill.weapons.map(type => Jd[type]()).join("或")].filter(Boolean);
    if (needs.length) parts.push(`需要裝備${needs.join("與")}。`);
    let weapon = null;
    if (typeof skill.create === "function") try { weapon = skill.create(); } catch { weapon = null; }
    if (weapon) {
      const numbers = [], cooldown = weapon.cdBase ?? weapon.cooldown?.(), damage = weapon.cfg?.dmg?.(1) * (weapon.dmgScale ?? 1);
      if (cooldown > 0) numbers.push(`基礎冷卻 ${round(cooldown, 2)} 秒`);
      if (damage > 0) numbers.push(`每擊基礎傷害 ${round(damage, 1)}`);
      for (const effect of weapon.effects ?? []) if (effect.fmt && Number.isFinite(effect.base)) numbers.push(`${d(effect.label)} ${amount(effect, effect.base)}${effect.max ? `（上限 ${amount(effect, effect.max)}）` : ""}`);
      if (numbers.length) parts.push(`剛學會時：${numbers.join("；")}。`);
    }
    if (parts.length) skills[id] = parts;
  }

  const talents = {};
  for (const [id, talent] of Object.entries(It)) if (talent.maxRank > 2)
    talents[id] = Array.from({ length: talent.maxRank - 2 }, (_, i) => `Lv ${i + 2} · ${plain(talent.desc(i + 2))}`);

  for (const stage of stages) {
    const script = pt[stage.id], name = stageName(stage), at = { section: "stages", key: stage.id, entry: name, path: ["關卡圖鑑", name] };
    // A raid moves on by floors, not by the clock.
    if (!isRaidStage(stage.id)) docs.push({ ...at, id: `stages:${stage.id}-waves`, words: [`時程:${name}`], title: `${name}・出怪時程`, text: [
      `T${stage.tier}，每局 ${clock(script.runLength)}。${script.jobExp ? `職業經驗 ×${script.jobExp}。` : ""}${script.mobExp ? `小怪經驗 ×${script.mobExp}。` : ""}`,
      ...(script.waves ?? []).map(wave => `${clock(wave.from)}–${clock(Math.min(wave.to, script.runLength))}：${[...new Set(wave.pool.map(uu))].join("、")}；每秒約 ${round(wave.perSecond, 1)} 隻，同時最多 ${wave.maxAlive} 隻（怪物數量最低時）`),
      ...script.bosses.map(boss => boss.t == null ? "" : `${clock(boss.t)}：${Xe[boss.id]?.boss === "mvp" ? "MVP" : "小頭目"} ${uu(boss.id)}`)].filter(Boolean).join("\n") });
    const raid = isRaidStage(stage.id) ? "大型遠征的簡單難度：" : "";
    docs.push({ ...at, id: `stages:${stage.id}-loot`, words: [`掉落率:${name}`], title: `${name}・裝備掉落率`, text: [`${raid}每次擊殺的機率，難度滑桿最低。${raid ? "標準、困難與噩夢更高。" : "怪物更多、更強時機率更高。"}`,
      ...inStage(stage).map(id => { const odds = gearOdds(id); return odds && `${uu(id)}：${odds.items.map(([item, chance]) => `${item} ${percent(chance)}`).join("、")}`; }).filter(Boolean)].join("\n") });
  }

  // The same facts seen from the other side.
  const table = (id, section, title, path, entry, rows, words) => { if (rows.length) docs.push({ id, section, title, path, entry, words, text: rows.join("\n") }); };
  const where = id => `${uu(id)}（${Xe[id].boss === "mvp" ? "MVP，" : Xe[id].boss ? "小頭目，" : ""}${homes.get(id).map(stageName).join("、")}）`;
  const seen = [...homes.keys()].filter(id => jr[id]), byStage = pick => {
    const chosen = seen.filter(pick), rows = Map.groupBy(chosen, id => stageName(homes.get(id)[0]));
    return [...rows].map(([stage, ids]) => `${stage}：${ids.map(id => (Xe[id].boss === "mvp" ? "MVP " : Xe[id].boss ? "小頭目 " : "") + uu(id)).join("、")}`);
  };
  const first = where(seen[0]) && uu(seen[0]);
  for (const [key, label] of Object.entries(_u)) {
    const name = d(label);
    table(`monsters:weak-${key}`, "monsters", `弱點是${name}的魔物`, ["魔物圖鑑", "依弱點"], first, byStage(id => n8(jr[id].element).includes(key)), [`弱點:${name}`]);
    table(`monsters:element-${key}`, "monsters", `${name.replace(/屬性$/u, "")}屬性的魔物`, ["魔物圖鑑", "依屬性"], first, byStage(id => jr[id].element === key), [`屬性:${name}`]);
  }
  for (const [key, label] of Object.entries(e8)) table(`monsters:race-${key}`, "monsters", `${d(label)}種族的魔物`, ["魔物圖鑑", "依種族"], first, byStage(id => jr[id].race === key), [`種族:${d(label)}`]);
  for (const [key, label] of Object.entries(t8)) table(`monsters:size-${key}`, "monsters", `${d(label)}魔物`, ["魔物圖鑑", "依體型"], first, byStage(id => jr[id].size === key), [`體型:${d(label)}`]);

  table("monsters:elements", "monsters", "屬性相剋", ["魔物圖鑑", "屬性相剋"], first, Object.entries(_u).map(([key, label]) => {
    const weak = n8(key).map(id => d(_u[id])), resists = o8(key);
    return `${d(label).replace(/屬性$/u, "")}屬性的魔物：${weak.length ? `弱點是${weak.join("、")}` : "沒有弱點"}${resists ? `，抵抗${d(_u[resists])}` : ""}`;
  }), ["相剋:"]);

  // "Which one is the highest" needs everything side by side.
  const ranked = (rows, unit, count) => [...Map.groupBy(rows.sort((a, b) => b[0] - a[0]).slice(0, count), ([value]) => value)].map(([value, list]) => `${value.toLocaleString("en-US")}${unit}：${[...new Set(list.map(([, name]) => name))].join("、")}`);
  const gains = seen.flatMap(id => homes.get(id).map(stage => [Number(round(Xe[id].exp * (Xe[id].boss ? 1 : pt[stage.id].mobExp ?? 1), 1)), `${uu(id)}（${stageName(stage)}）`, !!Xe[id].boss]));
  table("monsters:top-exp", "monsters", "經驗最多的魔物", ["魔物圖鑑", "排行"], first, ["每隻的基礎經驗，已含關卡的小怪經驗倍率。等級比魔物高會再減少。", "一般魔物：", ...ranked(gains.filter(row => !row[2]), "", 18), "頭目與 MVP：", ...ranked(gains.filter(row => row[2]), "", 14)], ["排行:經驗"]);
  const health = seen.filter(id => Xe[id].boss).flatMap(id => homes.get(id).filter(stage => !isRaidStage(stage.id) && !pt[stage.id].story).map(stage => {
    const text = plain(expeditionBossHpTags(pt[stage.id], stageEnemyDefinition(pt[stage.id], id))), hp = Number(text.split(d("Normal")).at(-1).replace(/\D/g, ""));
    return [hp, `${uu(id)}（${stageName(stage)}）`];
  }));
  table("monsters:top-hp", "monsters", "血量最高的頭目", ["魔物圖鑑", "排行"], first, ["單人一般模式的預設 HP。大型遠征的頭目另計。", ...ranked(health, "", 20)], ["排行:血量"]);

  // "+2 STR" and "+3 STR" are one effect. Written-out effects stay with their own card.
  const effectOf = text => /^[+-][\d.]+%? ?(.{1,14})$/u.exec(text)?.[1] ?? /^(.{1,12}?) [+-][\d.]+%?$/u.exec(text)?.[1];
  const slotName = Object.fromEntries(ua.map(slot => [slot.gear, slot.name]));
  const compound = { weapon: "武器", armor: "護甲", shield: "盾牌", garment: "披肩", shoes: "鞋子", headgear: "頭部", accessory: "飾品" };
  function byEffect(section, noun, path, things) {
    const groups = new Map();
    for (const { name, effects } of things) for (const text of effects) {
      const own = plain(text).replace(/^★ /u, ""), effect = effectOf(own);
      if (effect) groups.set(effect, [...groups.get(effect) ?? [], [name, own]]);
    }
    const entry = things[0].entry;
    for (const [effect, rows] of groups) {
      const size = text => Math.abs(parseFloat(/[+-][\d.]+/.exec(text)[0]));
      const values = Map.groupBy(rows.sort((a, b) => size(b[1]) - size(a[1])), row => row[1]);
      table(`${section}:effect-${effect}`, section, `${effect}的${noun}`, path, entry, [...values].map(([value, list]) => `${value}：${[...new Set(list.map(([name]) => name))].join("、")}`), [`${noun}:${effect}`]);
    }
  }
  byEffect("cards", "卡片", ["各部位卡片", "依效果"], Object.values(Zt).filter(card => sK().has(card.id)).map(card => ({ name: `${jt(card.id)}（${compound[card.compound] ?? card.compound}）`, entry: jt(card.id), effects: wn(card.bonuses) })));
  byEffect("equip", "裝備", ["各部位裝備", "依 ★ 效果"], gear.flatMap(item => tiersOf(item.id).map(tier => ({ name: `${label(item.id)}（${slotName[item.slot]}，T${tier}）`, entry: kt(item.id),
    effects: wn(Ri({ itemId: item.id, tier, quality: 0, refine: 0, cards: [], affixes: [] })) }))));
  byEffect("pets", "寵物", ["寵物", "依忠誠加成"], Object.values($n).filter(pet => !pet.secret).map(pet => ({ name: d(pet.petName ?? Xe[pet.id]?.name ?? pet.id), entry: uu(pet.id), effects: wn(pet.bonuses) })));

  const weapons = gear.filter(item => item.slot === "weapon");
  for (const [key, name, items] of [["atk", "ATK", weapons], ["matk", "MATK", weapons], ["def", "DEF", gear.filter(item => item.slot !== "weapon")]]) {
    const tiers = [...new Set(items.flatMap(item => tiersOf(item.id)))].sort().toReversed();
    table(`equip:top-${key}`, "equip", `基礎 ${name} 最高的裝備`, ["各部位裝備", "排行"], kt(items[0].id), ["傳說品質、未精煉的基礎值，不含詞綴與加成。", ...tiers.flatMap(tier => {
      const rows = items.filter(item => tiersOf(item.id).includes(tier)).map(item => [kn({ itemId: item.id, tier, quality: 4, refine: 0 })[key], `${label(item.id)}（${item.wtype ? Jd[item.wtype]() : slotName[item.slot]}）`]).filter(([value]) => value);
      return rows.length ? [`T${tier}：`, ...ranked(rows, ` ${name}`, tier === tiers[0] ? 18 : 8)] : [];
    })], [`排行:${name}`]);
  }
  for (const id of new Set(weapons.flatMap(item => TL(item) ?? []))) {
    const own = weapons.filter(item => TL(item)?.includes(id)), kinds = Map.groupBy(own, item => Jd[item.wtype]());
    const restricted = gear.filter(item => item.slot !== "weapon" && TL(item)?.includes(id));
    table(`equip:job-${id}`, "equip", `${jobName(id)}可用的武器與專屬裝備`, ["各部位裝備", "依職業"], kt(own[0].id), [`能用的武器類型：${[...kinds.keys()].join("、")}。沒有列出職業限制的防具與飾品所有職業都能穿。`,
      ...[...kinds].map(([kind, items]) => `${kind}：${[...new Set(items.map(item => `${label(item.id)}（T${tiersOf(item.id).join("／T")}）`))].join("、")}`),
      ...(restricted.length ? [`有職業限制、但${jobName(id)}能穿的裝備：${[...new Set(restricted.map(item => label(item.id)))].join("、")}`] : [])], [`職業:${jobName(id)}`]);
  }

  // The game's own quality rolls, run over the whole range of the random number.
  const source = name => Object.getOwnPropertyDescriptor(Is.prototype, name).value.toString();
  function qualities(method, minimum, { easy = 0, discovery = 0, checks = 0, stage = "" }) {
    let at = 0;
    const roll = Function("ge", `return ({${source(method)}})`)(() => at)[method], counts = [0, 0, 0, 0, 0, 0], steps = 20000;
    const run = { difficulty: { easy }, stats: { discovery }, t3n: checks, stageId: stage };
    for (let i = 0; i < steps; i++) { at = (i + .5) / steps; counts[roll.call(run, minimum)]++; }
    return counts.map((n, tier) => n && `${Ue[tier].name} ${round(n / steps * 100, 1)}%`).filter(Boolean).join("、");
  }
  const enemies = ["一般魔物", "小頭目", "MVP"], quality = { section: "quality", entry: "五種品質", path: ["品質"] };
  docs.push({ ...quality, id: "quality:gear-low", words: ["品質:"], title: "T1、T2 裝備掉落品質機率", text: ["已經掉出一件裝備時，各品質的機率（尋寶率 0）：",
    ...enemies.flatMap((name, i) => [`一般模式・${name}：${qualities("rollGearQuality", i, {})}`, `簡單模式・${name}：${qualities("rollGearQuality", i, { easy: 1 })}`]),
    ...enemies.map((name, i) => `一般模式・尋寶率 50%・${name}：${qualities("rollGearQuality", i, { discovery: .5 })}`)].join("\n") });
  docs.push({ ...quality, id: "quality:gear-high", words: ["品質:"], title: "T3 以上裝備掉落品質機率", text: ["T3、T4 掉出一件裝備後，各品質的機率（尋寶率 0）。「挑戰 N 項」是勾選的額外挑戰數量，沒勾選是 0 項：",
    ...enemies.flatMap((name, i) => [`簡單模式・${name}：${qualities("rollT3GearQuality", i, { easy: 1 })}`,
      ...[0, 1, 2, 3, 4].map(checks => `一般模式・挑戰 ${checks} 項・${name}：${qualities("rollT3GearQuality", i, { checks })}`)]),
    ...enemies.map((name, i) => `一般模式・挑戰 4 項・尋寶率 50%・${name}：${qualities("rollT3GearQuality", i, { checks: 4, discovery: .5 })}`)].join("\n") });
  docs.push({ ...quality, id: "quality:gear-glast", words: ["品質:古城"], title: "克雷斯特漢姆古城裝備品質機率", text: ["古城掉的裝備最低為稀有。已經掉出一件裝備時，各品質的機率（尋寶率 0）：",
    ...enemies.flatMap((name, i) => [`簡單模式・${name}：${qualities("rollT3GearQuality", i, { easy: 1, stage: "glast_heim" })}`,
      ...[0, 4].map(checks => `一般模式・挑戰 ${checks} 項・${name}：${qualities("rollT3GearQuality", i, { checks, stage: "glast_heim" })}`)])].join("\n") });

  return { facts, skills, talents, docs, notes: pV, monsters: Object.fromEntries(["goblin", "goblin_3", "goblin_5", "goblin_archer", "condor", "goblin_steam", "goblin_leader"].map(id => [id, uu(id)])),
    jobs: Object.fromEntries(Object.values(we).length ? ["swordsman", "merchant", "knight", "blacksmith", "monk", "taekwon", "star_gladiator", "crusader", "thief", "assassin", "rogue", "ninja", "archer", "hunter", "bard", "gunslinger", "mage", "wizard", "sage", "alchemist", "soul_linker", "acolyte", "priest"].map(id => [id, (() => { try { return jobName(id); } catch { return ""; } })()]) : []) };
}

const dated = text => text.replace(/(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日/u, (_, y, m, day) => `${y}-${m.padStart(2, "0")}-${day.padStart(2, "0")}`);
// Old notes may contradict today's rules. "history" keeps them out of ordinary questions.
function updateNotes(release, notes) {
  const at = { section: "news", entry: "更新紀錄", path: ["平衡調整", "更新紀錄"], history: true };
  const site = [release, ...release.history].map(({ version, date, changes }) => ({ ...at, id: `news:version-${version}`, title: `更新 ${version}（${dated(date)}）`, text: changes.join("\n") }));
  const original = notes.split(/^## /mu).slice(1).map(part => {
    const [head, ...lines] = part.split("\n"), [version, date = ""] = head.split(" — ");
    let chapter = "";
    const text = lines.map(line => line.startsWith("### ") ? (chapter = line.slice(4).trim(), "") : line.startsWith("- ") ? (chapter ? `${chapter}：` : "") + line.slice(2) : line).map(line => line.replace(/\*\*|`/g, "").trim()).filter(Boolean).join("\n");
    return { ...at, id: `news:original-${version.replace(/[^\w.]+/g, "-")}`, title: `更新 ${version}（${dated(date)}）`, text };
  }).filter(doc => doc.text && /\d{4}-/.test(doc.title));
  return [...site, ...original];
}

// Modes the Wiki has no chapter for. Their numbers come from the rules both sides share.
async function modes({ monsters, jobs }) {
  const pk = await import(new URL("extensions/pk-arena/protocol.js", game)), { pkDefaults } = await import("../server/pk-arena-settings.mjs");
  const war = await import(new URL("standalone-guild-war-rules.js", game)), defense = await import(new URL("standalone-tower-defense-rules.js", game));
  const roles = { vanguard: "先鋒", guard: "近衛", defender: "重裝", specialist: "特種", sniper: "狙擊", caster: "術師", medic: "醫療" }, time = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const arena = { section: "pvp", entry: "快速對戰與指定邀戰", path: ["PvP", "PK 場"] }, siege = { section: "war", entry: "天賦與制式裝備", path: ["公會戰", "制式裝備"] };
  const camp = { section: "special", entry: "螞蟻地獄｜世界王與副本王", path: ["特殊副本", "哥布靈營地防衛戰"] };
  // Three kinds share the name of one goblin.
  const called = enemy => `${monsters[enemy.monster]}（HP ${enemy.hp.toLocaleString("en-US")}）`;
  const kinds = Object.entries(defense.ENEMIES), paths = { north: "北路", south: "南路", northAir: "北側空中", southAir: "南側空中" };
  return [
    { ...arena, id: "pvp:pk-arena", title: "PK 場", alias: "PK場", text: [
      `在普隆德拉南門找「PK 場管理員」報名。每場最多 ${pk.PK_CAP} 人混戰，隨時進出，滿了自動開下一場。`,
      `公開場依戰力（裝備分數）分級：${pk.PK_LEVEL_NAMES.join("、")}，不同級別不會遇到。填房號時不分戰力，相同房號的人進同一場。`,
      `可單獨參戰，也可由隊長把 PK 場設為隊伍目標，最多 ${pk.PK_TEAM_CAP} 人一隊。隊友不互相攻擊。`,
      "自己的裝備、卡片、寶石、素質、天賦和寵物照常生效。場內沒有經驗、掉落與寶箱，離開後存檔不會改變。",
      `進場前從會的技能中選滿欄位，再做 ${pk.PK_PICKS} 次技能強化，下次可沿用上次的選擇。`,
      `點一下玩家就會鎖定，技能優先攻擊鎖定的人。`].join("\n") },
    { ...arena, id: "pvp:pk-arena-rules", title: "PK 場的復活、傷害與離場規則", text: [
      `玩家對玩家的傷害為遠征傷害的 ${pkDefaults.pvp}%（預設值，管理員可能調整）。`,
      `倒下後第一次 ${pkDefaults.respawn} 秒復活，之後每次多 ${pkDefaults.respawnStep} 秒，最多 ${pkDefaults.respawnMax} 秒（預設值）。復活後保護 ${pk.PK_PROTECT_MS / 1000} 秒，攻擊他人會提前結束保護。`,
      `從暫停選單離開。被攻擊後 ${pk.PK_COMBAT_MS / 1000} 秒內離開算倒下一次。`,
      `斷線時角色在場上留 ${pk.PK_OFFLINE_MS / 1000} 秒，${pk.PK_SEAT_MS / 1000} 秒內連回來保留戰績。離場再進也會接續剩餘 HP 與復活等待。`].join("\n") },
    { ...siege, id: "war:standard-gear", title: "公會戰制式裝備數值", text: Object.entries(war.STANDARD).map(([slot, items]) => `${war.SLOTS[slot][0]}：${[...new Set(items.map(([name, stats]) => `${name}（${stats.replaceAll(" · ", "，")}）`))].join("、")}`).join("\n") },
    { ...camp, id: "special:goblin-defense", title: "哥布靈營地防衛戰", text: [
      "到噴泉廣場或南門的「特殊副本」挑戰的單人塔防小遊戲。不能在隊伍中進入。",
      `哥布靈會從兩條路進攻。編隊最多 ${defense.SQUAD_LIMIT} 人，場上同時最多 ${defense.DEPLOY_LIMIT} 人。近戰部署在道路上擋人，弓箭手、法師與補師部署在高台。`,
      `營地耐久 ${defense.LIVES}。漏掉一名一般敵人扣 1，哥布靈首領扣 ${defense.ENEMIES.leader.leak}。耐久全滿得三星，剩 5 以上兩星，其餘一星。`,
      "你的角色會套用素質、裝備、精煉與卡片。傭兵是固定數值，可免費支援。",
      "試著在兩條路的交會處擋人，後方配置弓箭手與法師。"].join("\n") },
    { ...camp, id: "special:goblin-defense-roles", title: "哥布靈營地防衛戰的職務", text: Object.entries(defense.ROLES).map(([role, rule]) =>
      `${roles[role]}：部署費用 ${rule.cost}，擋 ${rule.block} 人，${rule.high ? "高台" : "道路"}，再部署 ${rule.redeploy} 秒${rule.air ? "，可打空中" : ""}${rule.magic ? "，魔法傷害" : ""}${rule.heals ? "，治療隊友" : ""}。職業：${Object.entries(jobs).filter(([job, name]) => name && defense.jobRole(job) === role).map(([, name]) => name).join("、")}`).join("\n") },
    { ...camp, id: "special:goblin-defense-waves", title: "哥布靈營地防衛戰的敵人與波次", text: [
      ...kinds.map(([, enemy]) => `${called(enemy)}：攻擊 ${enemy.atk}，減傷 ${Math.round(enemy.armor * 100)}%${enemy.air ? "，空中" : ""}${enemy.reach ? "，遠程" : ""}`),
      ...defense.DEFENSE_WAVES.map(wave => `${time(wave.t)}：${paths[wave.route]} ${called(defense.ENEMIES[wave.kind])} ×${wave.count}`)].join("\n") },
  ];
}

export async function extraDocs(data) {
  const release = JSON.parse(await readFile(new URL("release.json", game), "utf8"));
  return [...data.docs, ...await modes(data), ...updateNotes(release, data.notes)];
}
