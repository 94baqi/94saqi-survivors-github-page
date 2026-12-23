import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, matchesGlob, normalize } from "node:path";
import test from "node:test";
import { shellLabels, uiText, uiLabel, loadUiText } from "../ro-survivors-frontend-2026-12-02/standalone-ui-text.js";

const repo = new URL("../", import.meta.url);
const root = new URL("ro-survivors-frontend-2026-12-02/", repo);
const read = path => readFileSync(new URL(path, root), "utf8");
const p2p = readdirSync(new URL("extensions/p2p/", root)).filter(name => name.endsWith(".js")).map(name => "extensions/p2p/" + name);
const files = { en: "en", es: "es", ja: "ja", "pt-BR": "pt-br" };
const tables = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([language, name]) =>
  [language, { ...shellLabels[language], ...(await import(new URL(`standalone-ui-${name}.js`, root))).default }])));
const han = /\p{Script=Han}/u;
const placeholders = text => (text.match(/\{\d+\}/g) ?? []).sort().join();
const literal = /"((?:[^"\\\n]|\\.)*)"/g;
const sources = code => [...code.matchAll(literal)].map(match => match[1])
  .filter(text => han.test(text)).map(text => text.replace(/\\n/g, "\n").replace(/\\"/g, '"'));

// The first argument of every uiText() call, including `ready ? "a" : "b"`.
function uiKeys(code) {
  const keys = [];
  for (const { index } of code.matchAll(/\buiText\(/g)) {
    let depth = 0, end = index + 7, quote = false;
    for (; end < code.length; end++) {
      const char = code[end];
      if (quote) { if (char === "\\") end++; else if (char === '"') quote = false; continue; }
      if (char === '"') quote = true;
      else if ("([{".includes(char)) depth++;
      else if (")]}".includes(char) && depth-- === 0) break;
      else if (char === "," && depth === 0) break;
    }
    keys.push(...sources(code.slice(index + 7, end)));
  }
  return keys;
}

test("every interface string is translated in all languages with the same values", () => {
  const used = new Set();
  for (const file of [...readdirSync(root).filter(name => name.endsWith(".js")), ...p2p, "build/main-B5fPZH1M.js"]) {
    for (const key of uiKeys(read(file))) used.add(key);
  }
  assert.ok(used.size > 1000, `found only ${used.size} strings`);
  for (const [language, table] of Object.entries(tables)) {
    assert.deepEqual([...used].filter(key => !Object.hasOwn(table, key)), [], `missing in ${language}`);
    for (const [key, text] of Object.entries(table)) {
      assert.equal(placeholders(text), placeholders(key), `${language}: ${key}`);
      if (language !== "ja") assert.doesNotMatch(text.replace("R大", ""), /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, `${language}: ${key}`);
    }
  }
  assert.deepEqual(Object.keys(tables.es).filter(key => !Object.hasOwn(tables.ja, key)), []);
});

test("guild war, PvP, raid and P2P screens have no Chinese text outside the tables", () => {
  const modules = readdirSync(root).filter(name =>
    /^standalone-(guild-war|guild-emblem|pvp|town-pvp|town-banners|town-war-news|duel|dark-lord-raid)[\w-]*\.js$/.test(name)).concat(p2p, "standalone-party-client.js", "standalone-party-invite.js");
  assert.ok(modules.length > 20);
  const missing = [];
  for (const file of modules) {
    const code = read(file).replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const text of sources(code)) for (const [language, table] of Object.entries(tables)) {
      // Built-in emblems are translated as a color and a shape together, and
      // issued weapons together with their prefix.
      const known = [text, `蔚藍${text}`, `${text}北星`, `${text}長劍`].some(key => Object.hasOwn(table, key));
      if (!known) missing.push(`${file}: ${text} (${language})`);
    }
    for (const [template] of code.matchAll(/`[^`]*`/g)) {
      const rest = template.replace(/uiText\("[^"]*"/g, "").replace(literal, "");
      if (han.test(rest)) missing.push(`${file}: ${rest.slice(0, 120)}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("monster packs name their monsters in Japanese and translate Spanish text", async () => {
  const { builtins } = await import(new URL("extensions/builtins.js", root));
  for (const pack of builtins.filter(pack => pack.translations["zh-TW"])) {
    const japanese = { ...pack.translations.ja, ...shellLabels.ja };
    for (const key of Object.keys(pack.translations["zh-TW"])) {
      // English and Portuguese keep monster names that are the same in the source.
      if (["pyramid", "orc-village", "labyrinth", "geffen-dungeon"].includes(pack.id)) assert.ok(japanese[key], `${pack.id}: ${key}`);
      if (pack.id === "geffen-dungeon" && / (de|oscuro|espectral|sin|infernal|sureste)\b/.test(key)) {
        assert.ok(pack.translations.en[key] && shellLabels["pt-BR"][key], key);
      }
    }
  }
});

test("Japanese covers every advanced class and skill", () => {
  const story = read("standalone-glast-heim-story.js");
  const classes = [...story.matchAll(/en: "([^"]+)", zh: "([^"]+)", pt: /g)];
  assert.equal(classes.length, 13);
  for (const [, name, zh] of classes) assert.ok(Object.hasOwn(tables.ja, zh), name);
  for (const [, name] of read("standalone-advanced-skill-names.js").matchAll(/: "([^"]+)"/g)) assert.ok(Object.hasOwn(tables.ja, name), name);
});

test("a language is used once it has loaded, and an unknown string keeps its source", async t => {
  const document = globalThis.document;
  t.after(() => { globalThis.document = document; });
  globalThis.document = { documentElement: { lang: "ja" } };
  assert.equal(uiText("公會"), shellLabels.ja["公會"], "title screen labels are available at once");
  assert.equal(uiLabel("回到隊友身邊"), undefined);
  await loadUiText("ja");
  assert.equal(uiText("回到隊友身邊"), "仲間のもとへ戻る");
  assert.equal(uiText("unknown {0}", "$&"), "unknown $&");
  globalThis.document = { documentElement: { lang: "zh-TW" } };
  await loadUiText("zh-TW");
  assert.equal(uiText("回到隊友身邊"), "回到隊友身邊");
});

test("translated release notes keep the item order and tags", () => {
  const release = JSON.parse(read("release.json"));
  const tags = {
    en: { 新增: "New", 調整: "Changed", 改善: "Improved", 修正: "Fixed" },
    es: { 新增: "Nuevo", 調整: "Cambio", 改善: "Mejora", 修正: "Corrección" },
    ja: { 新增: "追加", 調整: "調整", 改善: "改善", 修正: "修正" },
  };
  let checked = 0;
  for (const entry of [release, ...release.history]) for (const [language, names] of Object.entries(tags)) {
    const changes = entry.translations?.[language];
    if (!changes) continue; // Older releases were published in Chinese and Portuguese.
    assert.equal(changes.length, entry.changes.length, `${entry.version} ${language}`);
    changes.forEach((line, index) => {
      assert.ok(line.startsWith(`[${names[entry.changes[index].match(/^\[([^\]]+)\]/)[1]]}] `), line);
      if (language !== "ja") assert.doesNotMatch(line, han);
    });
    checked++;
  }
  assert.ok(checked > 0);
});

test("the chat relay image contains every module it imports", () => {
  const docker = readFileSync(new URL("server/Dockerfile.chat-relay", repo), "utf8");
  const copied = [...docker.matchAll(/[\w./-]+\.m?js\b/g)].map(match => match[0]);
  // .dockerignore hides everything it does not re-include.
  const sent = readFileSync(new URL(".dockerignore", repo), "utf8").split("\n").filter(line => line.startsWith("!")).map(line => line.slice(1));
  const entry = copied.find(path => path.endsWith("chat-relay.mjs"));
  const pending = [entry.startsWith("server/") ? entry : `server/${entry}`], seen = new Set();
  while (pending.length) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    assert.ok(copied.some(path => path.endsWith(file.split("/").at(-1))), `${file} is not copied`);
    assert.ok(sent.some(rule => rule === file || matchesGlob(file, rule)), `${file} is hidden by .dockerignore`);
    const code = readFileSync(new URL(file, repo), "utf8");
    for (const [, path] of code.matchAll(/^(?:import|export)[^;]*?from\s*["'](\.[^"']+)["']/gm)) {
      pending.push(normalize(join(dirname(file), path)));
    }
  }
  assert.ok(seen.size > 2);
});

test("every README links to all languages", () => {
  const names = ["README.md", "README.en.md", "README.es.md", "README.pt-BR.md", "README.ja.md"];
  const headings = [];
  for (const name of names) {
    assert.ok(existsSync(new URL(name, repo)), name);
    const text = readFileSync(new URL(name, repo), "utf8");
    const top = text.split("\n").slice(0, 8).join("\n");
    for (const other of names) if (other !== name) assert.ok(top.includes(`(${other})`), `${name} → ${other}`);
    headings.push((text.match(/^#{1,4} /gm) ?? []).join());
  }
  assert.equal(new Set(headings).size, 1, "all versions have the same sections");
});
