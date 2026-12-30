/* RO Survivors「技能測試場：普攻＋輔助技能＋菁英／王怪」MOD v5（MOD Loader 格式）
 * 官方技能測試場（standalone-skill-test.js）只列出攻擊技能。這個 MOD：
 *   ・技能清單最上面多一個「普攻」：依角色目前武器、附魔自動用對應的普攻，15 張卡都升級普攻。
 *   ・補上原本被排除的輔助技能（影步、祝福、狂暴…共 59 個），標「輔助＋普攻」。
 *     輔助技能自己不會打人，所以測試時普攻會一起打；選卡分「技能升級」「普攻升級」兩組，共 15 張自由分配；
 *     結果另外列出「技能傷害／技能 DPS／普攻傷害／普攻 DPS」，複製結果也有。
 *   ・攻擊技能：多一個「加入普攻」開關（預設關＝和原本一樣）。開啟時普攻一起打、卡片可分給普攻、結果分開列出。
 * v4：配合主支 2.8.0（介面文字改走翻譯函式）更新補丁，功能與 v3 相同。
 * v5：測試對象多了「菁英波利」和「波利王（MVP）」各 1 隻，用來測對菁英、對頭目有加成的卡片。對應主支 2.16.0。
 * 測試沒問題後，直接把壓縮檔裡改好的 standalone-skill-test.js 和 standalone-skill-test.css 送進主支，就不需要這個 MOD。
 * 停用：網址加 ?nomod=skilltest-basic
 */
(function () {
  "use strict";
  var EDITS = [
 [
  "export function practiceChoices(game) {\n  const weapon = game.weapons[0];",
  "export function practiceChoices(game, weapon = game.weapons[0]) {   // weapon：要抽卡的技能（普攻也可以）"
 ],
 [
  "      this.total = 0;\n      this.bins = Array(duration / interval).fill(0);\n      this.basicAttack = null;",
  "      this.total = 0;\n      this.basicTotal = 0;   // 普攻造成的傷害（測輔助技能時分開統計）\n      this.bins = Array(duration / interval).fill(0);\n      // 普攻選項：記下角色原本的普攻（依武器、附魔決定），重設時再用它建立普攻\n      this.practiceBasicId = this.basicAttack;\n      const basic = this.weapons.find(w => w.id === this.basicAttack);\n      this.practiceBasicBase = basic && \"base\" in basic ? basic.base : undefined;\n      if (config.basic === \"only\") {   // 測「普攻」：測試對象直接換成角色目前武器的普攻\n        if (!this.practiceBasicId) throw Error(\"No basic attack\");\n        config.skill = this.practiceBasicId;\n      }\n      this.basicAttack = null;"
 ],
 [
  "    resetSkill() {\n      this.weapons = [];\n      this.slots = [];\n      this.addWeapon(this.config.skill);\n      for (const pick of this.picks) this.weapons[0].applyUpgrade(pick.upgrade);\n      this.recomputeStats();\n    }",
  "    resetSkill() {\n      this.weapons = [];\n      this.slots = [];\n      const mode = this.practiceBasicId ? this.config.basic : \"off\";\n      if (mode !== \"only\") this.addWeapon(this.config.skill);\n      this.basicAttack = null;\n      if (mode === \"with\" || mode === \"only\") {   // 普攻每次重新建立，「上一步」時升級才會正確退回\n        this.basicAttack = this.practiceBasicId;\n        this.addWeapon(this.basicAttack, false);\n        if (this.practiceBasicBase !== undefined) this.weapons[this.weapons.length - 1].base = this.practiceBasicBase;\n      }\n      for (const pick of this.picks) (pick.basic ? this.practiceBasicWeapon() : this.weapons[0]).applyUpgrade(pick.upgrade);\n      this.recomputeStats();\n    }\n\n    practiceBasicWeapon() {\n      return this.basicAttack ? this.weapons.find(w => w.id === this.basicAttack) ?? null : null;\n    }\n\n    // 記下這一下是誰打的，用來把普攻傷害分開統計（中毒、燃燒等持續傷害算在技能）\n    damageEnemy(enemy, amount, opts) {\n      const prev = this.hitSrc;\n      this.hitSrc = opts?.src;\n      try { return super.damageEnemy(enemy, amount, opts); }\n      finally { this.hitSrc = prev; }\n    }"
 ],
 [
  "      this.total += dealt;",
  "      this.total += dealt;\n      if (this.config.basic === \"with\" && this.hitSrc && this.hitSrc === this.basicAttack) this.basicTotal += dealt;"
 ],
 [
  "    return skill.kind === \"weapon\" && skill.create && !skill.tags?.some(tag => tag === \"basic\" || tag === \"buff\");\n  }).sort((a,b) => translate(skills[a].name).localeCompare(translate(skills[b].name),\"zh-TW\"));\n  for (const id of ids) {\n    const row = button(\"\", () => {\n      current?.setAttribute(\"aria-pressed\",\"false\");\n      current = row;\n      row.setAttribute(\"aria-pressed\",\"true\");\n      config.skill = id;\n      selected.replaceChildren(skillTitle(catalog,id));\n      go.disabled = false;\n    }, \"practice-option\");\n    row.dataset.skill = id;\n    row.setAttribute(\"aria-pressed\",\"false\");\n    row.append(skillTitle(catalog,id));\n    list.append(row);\n  }",
  "    // 輔助技能（影步、祝福、狂暴…）也列出來；普攻另外放在最上面\n    return skill.kind === \"weapon\" && skill.create && !skill.tags?.includes(\"basic\");\n  }).sort((a,b) => translate(skills[a].name).localeCompare(translate(skills[b].name),\"zh-TW\"));\n  const isBuff = id => !!skills[id].tags?.includes(\"buff\");\n  // 普攻：依角色目前的武器（短劍、弓、法杖…）與附魔，自動用對應的普攻\n  config.basic = \"off\";\n  let kind = null, withBasic = false;   // kind：目前選的是 basic（普攻）／buff（輔助技能）／skill（攻擊技能）\n  const basicRow = button(\"\", () => {\n    current?.setAttribute(\"aria-pressed\",\"false\");\n    current = basicRow;\n    basicRow.setAttribute(\"aria-pressed\",\"true\");\n    config.skill = undefined;\n    kind = \"basic\";\n    syncBasic();\n    selected.replaceChildren(basicTitle());\n    go.disabled = false;\n  }, \"practice-option\");\n  function basicTitle() {\n    const row = element(\"span\",\"practice-skill\");\n    const icon = element(\"img\");\n    icon.alt = \"\";\n    icon.src = catalog.icon(\"sword_mastery\");   // 普攻本身沒有圖示，借用劍術修練的圖\n    row.append(icon, element(\"b\",null,uiText(\"普攻\")), element(\"small\",\"practice-tag\",uiText(\"依目前武器\")));\n    return row;\n  }\n  basicRow.dataset.skill = \"basic 普攻 普通攻擊 attack\";\n  basicRow.setAttribute(\"aria-pressed\",\"false\");\n  basicRow.append(basicTitle());\n  list.append(basicRow);\n  for (const id of ids) {\n    const row = button(\"\", () => {\n      current?.setAttribute(\"aria-pressed\",\"false\");\n      current = row;\n      row.setAttribute(\"aria-pressed\",\"true\");\n      config.skill = id;\n      kind = isBuff(id) ? \"buff\" : \"skill\";\n      syncBasic();\n      selected.replaceChildren(skillTitle(catalog,id));\n      go.disabled = false;\n    }, \"practice-option\");\n    row.dataset.skill = id;\n    row.setAttribute(\"aria-pressed\",\"false\");\n    const title = skillTitle(catalog,id);\n    if (isBuff(id)) title.append(element(\"small\",\"practice-tag\",uiText(\"輔助＋普攻\")));\n    row.append(title);\n    list.append(row);\n  }"
 ],
 [
  "  right.append(selected, modes, element(\"h3\",null,uiText(\"寶箱道具 · 普通品質 +10\")));",
  "  // 「加入普攻」開關：攻擊技能可自己開關；輔助技能固定加入（不然沒有傷害）；選「普攻」時不用這個開關\n  const basicLabel = element(\"span\", null, uiText(\"加入普攻：關\"));\n  const basicNote = element(\"small\", null, uiText(\"開啟時普攻一起打，卡片可分給普攻，結果分開列出\"));\n  const basicToggle = button(\"\", () => { withBasic = !withBasic; syncBasic(); }, \"ro-btn practice-basic\");\n  basicToggle.append(basicLabel, basicNote);\n  function syncBasic() {\n    config.basic = kind === \"basic\" ? \"only\" : kind === \"buff\" || withBasic ? \"with\" : \"off\";\n    basicToggle.hidden = kind === \"basic\";\n    basicToggle.disabled = kind === \"buff\";\n    basicToggle.setAttribute(\"aria-pressed\", String(config.basic === \"with\"));\n    basicLabel.textContent = config.basic === \"with\" ? uiText(\"加入普攻：開\") : uiText(\"加入普攻：關\");\n    basicNote.textContent = kind === \"buff\" ? uiText(\"輔助技能自己沒有傷害，固定加入普攻\") : uiText(\"開啟時普攻一起打，卡片可分給普攻，結果分開列出\");\n  }\n  syncBasic();\n  right.append(selected, modes, basicToggle, element(\"h3\",null,uiText(\"寶箱道具 · 普通品質 +10\")));"
 ],
 [
  "有專屬神祇的技能自動獲得神祇 +2。\")));",
  "有專屬神祇的技能自動獲得神祇 +2。\")), element(\"p\",\"practice-note\",uiText(\"選「普攻」會測角色目前武器的普攻；開啟「加入普攻」時普攻會一起打（輔助技能如影步固定加入），15 張卡可分給技能或普攻，結果分開列出技能和普攻的傷害。\")), element(\"p\",\"practice-note\",uiText(\"菁英波利吃「對菁英」的加成；波利王是 MVP，吃「對頭目」的加成，部分技能對頭目的減傷也照常計算。兩隻都不會攻擊，屬性、體型、種族和一般波利相同。\")));"
 ],
 [
  "      \"DPS \" + number(game.total / Math.max(1,game.time)), uiText(\"擊殺 \") + game.kills].join(\"　\");",
  "      \"DPS \" + number(game.total / Math.max(1,game.time)),\n      ...(game.config.basic === \"with\" ? [uiText(\"（普攻 \") + number(game.basicTotal) + \"）\"] : []), uiText(\"擊殺 \") + game.kills].join(\"　\");"
 ],
 [
  "    const choices = cardPicks.length < picks ? practiceChoices(game) : [];\n    if (!choices.length) {",
  "    // 卡片分組：技能一組；輔助技能時普攻再一組（測「普攻」時，第一組就是普攻）\n    const mode = game.config.basic;\n    const basicWeapon = mode === \"with\" ? game.practiceBasicWeapon() : null;\n    const groups = cardPicks.length < picks ? [[game.weapons[0], mode === \"only\"], ...(basicWeapon ? [[basicWeapon, true]] : [])]\n      .map(([weapon, basic]) => ({weapon, basic, choices:practiceChoices(game, weapon)})).filter(g => g.choices.length) : [];\n    // 普攻卡片的說明文字要用普攻的數值來算\n    const asBasic = Object.create(game, {config:{value:{...game.config, skill:game.basicAttack}}});\n    if (!groups.length) {"
 ],
 [
  "    const options = element(\"div\",\"practice-cards\");\n    for (const {upgrade, label} of choices) {\n      const text = catalog.translate(label);\n      const card = button(\"\", () => {\n        game.weapons[0].applyUpgrade(upgrade);\n        cardPicks.push({label:text, upgrade});\n        game.recomputeStats();\n        choose();\n      }, \"practice-card\");\n      card.append(element(\"small\",null,uiText(\"普通\")),element(\"strong\",null,text),\n        element(\"span\",null,catalog.cardText(game,upgrade)));\n      options.append(card);\n    }",
  "    const sections = [];\n    for (const {weapon, basic, choices} of groups) {\n      const options = element(\"div\",\"practice-cards\");\n      for (const {upgrade, label} of choices) {\n        const text = (basic ? uiText(\"普攻・\") : \"\") + catalog.translate(label);\n        const card = button(\"\", () => {\n          weapon.applyUpgrade(upgrade);\n          cardPicks.push({label:text, upgrade, basic});\n          game.recomputeStats();\n          choose();\n        }, \"practice-card\");\n        card.append(element(\"small\",null,basic ? uiText(\"普通 · 普攻\") : uiText(\"普通\")),element(\"strong\",null,text),\n          element(\"span\",null,catalog.cardText(basic ? asBasic : game,upgrade)));\n        options.append(card);\n      }\n      if (groups.length > 1) sections.push(element(\"h3\",null,basic ? uiText(\"普攻升級\") : uiText(\"技能升級\")));\n      sections.push(options);\n    }"
 ],
 [
  "    modal.body.append(skillTitle(catalog,skill), options, element(\"p\",\"practice-note\",summary() || uiText(\"每次選擇一張卡，選好後自動開始測試。\")));",
  "    modal.body.append(skillTitle(catalog,skill), ...sections, element(\"p\",\"practice-note\",summary() || uiText(\"每次選擇一張卡，選好後自動開始測試。\")));"
 ],
 [
  "    const metrics = {[uiText(\"總傷害\")]:game.total, DPS:game.total / duration, [uiText(\"擊殺\")]:game.kills};",
  "    const metrics = {[uiText(\"總傷害\")]:game.total, DPS:game.total / duration, [uiText(\"擊殺\")]:game.kills};\n    if (game.config.basic === \"with\") {   // 輔助技能＋普攻：另外列出技能和普攻各自的傷害與 DPS\n      const skillTotal = game.total - game.basicTotal;\n      Object.assign(metrics, {[uiText(\"技能傷害\")]:skillTotal, [uiText(\"技能 DPS\")]:skillTotal / duration,\n        [uiText(\"普攻傷害\")]:game.basicTotal, [uiText(\"普攻 DPS\")]:game.basicTotal / duration});\n    }"
 ],
 [
  "    const desc = targetLabel(count) + uiText(\"波利 · 共 \") + number(totalHp) + uiText(\" HP · 5 分鐘\");",
  "    const desc = targetLabel(target) + uiText(target.detail) + number(totalHp) + uiText(\" HP · 5 分鐘\") +\n      ({with:uiText(\" · 搭配普攻\"), only:uiText(\" · 普攻\")}[game.config.basic] ?? \"\");"
 ],
 [
  "  icon.src = catalog.icon(id);",
  "  icon.src = catalog.icon(id) || catalog.icon(\"sword_mastery\");   // 普攻沒有圖示時用劍術修練的圖"
 ],
 [
  "const targetLabel = count => count === 1 ? uiText(\"單體 · 1 隻\") : uiText(\"群體 · 40 隻\");",
  "// 測試對象：count 隻數、monster 怪物、elite 是否為菁英\nconst targets = {\n  single:{count:1, monster:\"poring\", label:\"單體 · 1 隻\", detail:\"波利 · 共 \"},\n  group:{count:40, monster:\"poring\", label:\"群體 · 40 隻\", detail:\"波利 · 共 \"},\n  elite:{count:1, monster:\"poring\", elite:true, label:\"菁英波利 · 1 隻\", detail:\" · 共 \"},\n  mvp:{count:1, monster:\"mastering\", label:\"波利王 MVP · 1 隻\", detail:\" · 共 \"},\n};\nconst targetOf = config => targets[config.target] ?? (config.count === 1 ? targets.single : targets.group);\nconst targetLabel = target => uiText(target.label);"
 ],
 [
  "  return {map, bgm, runLength:duration, bosses:[],",
  "  // preload：先載入波利王的圖\n  return {map, bgm, preload:[\"mastering\"], runLength:duration, bosses:[],"
 ],
 [
  "        const enemy = super.spawnEnemy(\"poring\", 1, false, {x:px, y:py});\n        if (!enemy) break;\n",
  "        const target = targetOf(this.config);\n        const enemy = super.spawnEnemy(target.monster, 1, false, {x:px, y:py}, !!target.elite);\n        if (!enemy) break;\n        if (enemy.def.boss) {\n          this.bossBrains.delete(enemy);   // 波利王不放技能、不叫小怪\n          enemy.tierFury = true;   // 視為已狂暴過：半血時不會進入無敵，DPS 才不會被打斷\n        }\n"
 ],
 [
  "const config = {count:1, items:{}};",
  "const config = {count:1, target:\"single\", items:{}};"
 ],
 [
  "  for (const count of [1,40]) {\n    const mode = button(targetLabel(count), () => {\n      config.count = count;\n",
  "  for (const [id, target] of Object.entries(targets)) {\n    const {count} = target;\n    const mode = button(targetLabel(target), () => {\n      config.count = count;\n      config.target = id;\n"
 ],
 [
  "    mode.dataset.count = count;\n    mode.setAttribute(\"aria-pressed\", String(count === config.count));",
  "    mode.dataset.target = id;\n    if (target === targets.single || target === targets.group) mode.dataset.count = count;\n    mode.setAttribute(\"aria-pressed\", String(id === config.target));"
 ],
 [
  "  const {skill, count, items} = game.config;",
  "  const {skill, items} = game.config;\n  const target = targetOf(game.config);"
 ]
];
  ROMODS.register({ id: "skilltestbasic", name: "技能測試場：普攻＋輔助技能＋菁英／王怪", version: "5",
    data: { files: { "standalone-skill-test.js": { edits: EDITS } }, css: ".practice-basic{display:block;box-sizing:border-box;width:100%;min-width:0;margin-top:8px;padding:8px 4px;height:auto}.practice-basic small{display:block;font-size:12px;margin-top:3px}.practice-basic:disabled{opacity:1}.practice-tag{margin-left:auto;padding:1px 6px;border-radius:8px;background:#e6eefb;color:#546d90;font-size:12px;font-weight:bold;white-space:nowrap}" } });
})();
