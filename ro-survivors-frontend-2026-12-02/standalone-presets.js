import { presetsKey as KEY, progressStorage } from "./save-storage.js";
import { saveKey, savePrefix } from "./save-slots.js";

// Keep the original per-character v1 arrays. The two new slots start empty.
export const STANDALONE_PRESET_SLOTS = 5;
const validSlot = slot => Number.isInteger(slot) && slot >= 0 && slot < STANDALONE_PRESET_SLOTS;

export function standalonePresetHelp(tr, unreadable = false) {
  if (unreadable) return tr(
    "No se pudieron leer los presets de este navegador.",
    "Could not read presets from this browser.",
    "無法讀取此瀏覽器的預設組合。",
    "Não foi possível ler os presets deste navegador.",
    "このブラウザーのプリセットを読み込めませんでした。"
  );
  const n = STANDALONE_PRESET_SLOTS;
  return tr(
    `Guarda hasta ${n} presets por personaje. Con la sesión iniciada se guardan en la nube y te siguen a otros dispositivos. Recupera gratis tus atributos, especializaciones, talentos, sellos de habilidades, equipo con cartas, cosméticos, tinte y mascota.`,
    `Save up to ${n} presets per character. When signed in, they are saved to the cloud and follow you to other devices. Restore stats, specializations, talents, skill seals, gear with cards, cosmetics, dye and pet for free.`,
    `每個角色可儲存 ${n} 組預設組合，免費換回素質、專精、天賦、技能封印、裝備與卡片、外觀、染色及寵物。登入後會存到雲端，換裝置也能使用。`,
    `Salve até ${n} presets por personagem. Com a sessão iniciada, eles ficam na nuvem e acompanham você em outros dispositivos. Restaure grátis atributos, especializações, talentos, selos de habilidades, equipamento com cartas, cosméticos, tintura e mascote.`,
    `キャラクターごとに${n}つのプリセットを保存できます。ログイン中はクラウドに保存され、他の端末でも使えます。ステータス、専門化、タレント、スキル封印、カード付き装備、コスチューム、染料、ペットを無料で戻せます。`
  );
}

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isStat = value => value == null || Number.isFinite(value);

function parse(raw) {
  const all = JSON.parse(raw ?? "{}");
  if (!isRecord(all)) throw new Error("Invalid preset store");
  return Object.assign(Object.create(null), all);
}

// Presets can now arrive in an imported save. The window prints these fields.
function validPreset(data) {
  return data?.v === 1
    && (data.s === undefined || Array.isArray(data.s) && data.s.every(isStat))
    && (data.t === undefined || isRecord(data.t) && Object.values(data.t).every(isStat))
    && (data.e === undefined || isRecord(data.e)
      && Object.values(data.e).every(gear => Array.isArray(gear) && Number.isFinite(gear[1])))
    && (data.p == null || typeof data.p === "string" && !/[<>"'&]/.test(data.p));
}

function entries(all, id) {
  const list = all[id];
  if (!Array.isArray(list)) return [];
  return list.filter(entry => validSlot(entry?.slot) && validPreset(entry.data)
    && (entry.name == null || typeof entry.name === "string"));
}

// Presets already in the save stay in place. The old browser copy takes its own
// slot if that is free, otherwise the first free one. The save time identifies
// a preset that was merged before.
function addOld(all, old) {
  for (const id of Object.keys(old)) {
    const list = entries(all, id);
    const count = list.length;
    for (const entry of entries(old, id)) {
      if (list.some(other => other.at === entry.at)) continue;
      const free = slot => !list.some(other => other.slot === slot);
      const slot = [entry.slot, ...Array(STANDALONE_PRESET_SLOTS).keys()].find(free);
      if (slot === undefined) break;
      list.push({ ...entry, slot });
    }
    if (list.length > count) all[id] = list.sort((a, b) => a.slot - b.slot);
  }
  return all;
}

// Before cloud presets, each browser kept them in localStorage, outside the save.
const moved = new Set();
function oldPresets(keyFor) {
  const separate = () => progressStorage && progressStorage !== localStorage;
  return {
    getItem: () => separate() && !moved.has(keyFor(KEY)) ? localStorage.getItem(keyFor(KEY)) : null,
    // The new copy must be on disk first. Ignore the old one from here on, so
    // a slot cleared in the meantime does not come back.
    removeItem() {
      const key = keyFor(KEY);
      if (!separate() || moved.has(key)) return;
      moved.add(key);
      progressStorage.flush().then(() => localStorage.removeItem(key))
        .catch(error => console.warn("Move presets", error));
    }
  };
}

// Call this only once the identity's cloud save is settled. Presets written
// earlier would be replaced with the rest of the save by a cloud restore.
export function moveOldPresets(prefix = savePrefix()) {
  const keyFor = key => prefix + key;
  const old = oldPresets(keyFor);
  try {
    if (old.getItem() !== null) createStandalonePresets(progressStorage, keyFor, old).moveOld();
  } catch (error) {
    // A damaged copy stays where it is.
    console.warn("Move presets", error);
  }
}

// A save from before cloud presets says nothing about them. Importing or
// restoring one keeps the presets of the characters it contains.
export function keepPresets(data, previous) {
  if (Object.hasOwn(data, KEY) || !previous.has(KEY)) return data;
  let all;
  try { all = parse(previous.get(KEY)); } catch { return data; }
  const kept = data["ro-survivors.characters.v1"].filter(hero => entries(all, hero.id).length)
    .map(hero => [hero.id, all[hero.id]]);
  return kept.length ? { ...data, [KEY]: Object.fromEntries(kept) } : data;
}

export function createStandalonePresets(storage, keyFor, old = oldPresets(saveKey)) {
  // Resolve the active save namespace on each operation. Never replace a
  // damaged or inaccessible store with an empty one on the next write.
  function read() {
    const all = parse(storage.getItem(keyFor(KEY)));
    const raw = old.getItem();
    return raw === null ? all : addOld(all, parse(raw));
  }

  // Keep an empty store. A save without the key predates cloud presets, and
  // another device would then keep the presets that were cleared here.
  function write(all) {
    storage.setItem(keyFor(KEY), JSON.stringify(all));
    old.removeItem();
  }

  function update(id, slot, change) {
    if (!validSlot(slot)) throw new RangeError("Invalid preset slot");
    const all = read();
    const list = entries(all, id);
    const next = change(list.find(entry => entry.slot === slot));
    const rest = list.filter(entry => entry.slot !== slot);
    if (next) rest.push(next);
    if (rest.length) all[id] = rest.sort((a, b) => a.slot - b.slot);
    else delete all[id];
    write(all);
  }

  return {
    list: id => entries(read(), id),
    save(id, slot, data) {
      update(id, slot, current => data && {
        slot, at: Date.now(), ...(current?.name ? { name: current.name } : {}), data
      });
    },
    rename(id, slot, text) {
      const name = text.trim().slice(0, 20) || null;
      update(id, slot, current => {
        if (!current) throw new Error("Missing preset");
        if (name) current.name = name;
        else delete current.name;
        return current;
      });
      return name;
    },
    forget(id) {
      const all = read();
      if (!Object.hasOwn(all, id)) return;
      delete all[id];
      write(all);
    },
    moveOld: () => write(read()),
    reset() {
      if (storage.getItem(keyFor(KEY)) !== null) storage.setItem(keyFor(KEY), "{}");
      old.removeItem();
    }
  };
}
