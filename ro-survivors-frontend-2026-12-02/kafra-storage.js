import {BAG, clearGearDraft, transferGear, writeBag} from "./bag-changes.js";
export {BAG};

// The active stash still owns cards, jewels, materials and currency. Only
// whole gear objects (including their sockets and bindings) move between lists.
export const BAG_LIMIT = 1000;
export const WAREHOUSE_LIMIT = 5000;
export const WAREHOUSE = "ro-survivors.warehouse.v1";
export const RESERVE = "ro-survivors.reserve.v1";
export const STORAGE_KEYS = [WAREHOUSE, RESERVE];

export function wornGear(characters) {
  return new Set(characters.flatMap(hero => Object.values(hero.equipped ?? {})).filter(Boolean));
}

export function bagCount(items, worn) {
  return items.reduce((n, item) => n + Number(!worn.has(item.uid)), 0);
}

export function splitBag(items, worn, released) {
  const excess = bagCount(items, worn) - BAG_LIMIT;
  if (excess <= 0) return null;
  // Keep protected items first during the initial migration. Otherwise retain
  // the original order, so later drops never displace existing equipment.
  const moved = new Set();
  // With a full bag, put the just-removed piece away before touching other gear.
  if (released) {
    for (let i = items.length - 1; i >= 0 && moved.size < excess; i--) {
      if (released.has(items[i].uid) && !worn.has(items[i].uid)) moved.add(i);
    }
  }
  for (const protectedItem of [false, true]) {
    for (let i = items.length - 1; i >= 0 && moved.size < excess; i--) {
      const item = items[i];
      if (!worn.has(item.uid) && Boolean(item.safe) === protectedItem) moved.add(i);
    }
  }
  const kept = [], stored = [];
  items.forEach((item, i) => (moved.has(i) ? stored : kept).push(item));
  return {kept, stored};
}

export function readGear(storage, key) {
  const items = JSON.parse(storage.getItem(key) ?? "[]");
  if (!Array.isArray(items)) throw new Error("Invalid equipment storage");
  return items;
}

// IndexedDB batches same-turn writes in a single revision-checked transaction.
// On older browsers, shrink first and roll back both sides on quota failure.
function writeLists(storage, changes) {
  const writes = changes.map(([key, value]) => ({key, inventory:value.inventory, next: JSON.stringify(value), old: storage.getItem(key)}));
  const growth = entry => entry.next.length - (entry.old?.length ?? 0);
  writes.sort((a,b) => growth(a) - growth(b));
  const done = [];
  try {
    for (const entry of writes) {
      if (entry.inventory) writeBag(storage, entry.key, entry.next, entry.inventory);
      else storage.setItem(entry.key, entry.next);
      done.push(entry);
    }
  } catch (error) {
    for (const {key, old} of done.reverse()) {
      if (old === null) storage.removeItem(key);
      else storage.setItem(key, old);
    }
    throw error;
  }
}

// Character deletion also removes that character's bound starter pieces.
export function removeBoundGear(storage, keyFor, owner) {
  const changes = [];
  for (const name of STORAGE_KEYS) {
    const key = keyFor(name);
    const items = readGear(storage, key);
    const kept = items.filter(item => item.owner !== owner);
    if (kept.length !== items.length) changes.push([key, kept]);
  }
  writeLists(storage, changes);
}

export function storeExcess(storage, keyFor, stash, worn, released) {
  const split = splitBag(stash.inventory, worn, released);
  if (!split) return null;
  const warehouse = readGear(storage, keyFor(WAREHOUSE));
  const n = Math.min(split.stored.length, Math.max(0, WAREHOUSE_LIMIT - warehouse.length));
  transferGear(stash.inventory, split.kept, split.stored, "overflow");
  const writes = [[keyFor(BAG), {...stash, inventory: split.kept}]];
  if (n) writes.push([keyFor(WAREHOUSE), warehouse.concat(split.stored.slice(0,n))]);
  if (n < split.stored.length) {
    const reserve = readGear(storage, keyFor(RESERVE));
    writes.push([keyFor(RESERVE), reserve.concat(split.stored.slice(n))]);
  }
  writeLists(storage, writes);
  clearGearDraft(stash.inventory);
  stash.inventory.splice(0, stash.inventory.length, ...split.kept);
  return {stored: n, reserved: split.stored.length - n, moved: split.stored};
}

// Select positions, not UIDs. Some legacy backups contain duplicate UIDs.
// Check the original strings before moving anything from an open panel.
export function openStorage(storage, keyFor, worn) {
  const keys = [BAG, ...STORAGE_KEYS].map(keyFor);
  const before = keys.map(key => storage.getItem(key));
  const stash = JSON.parse(before[0] ?? '{"inventory":[]}');
  const lists = [stash.inventory ?? [], ...keys.slice(1).map(key => readGear(storage, key))];
  function available(tab) {
    return tab === 0 ? WAREHOUSE_LIMIT - lists[1].length : BAG_LIMIT - bagCount(lists[0], worn);
  }
  function move(tab, selected) {
    if (!selected.size || selected.size > available(tab) ||
        keys.some((key, i) => key !== keyFor([BAG,...STORAGE_KEYS][i]) || before[i] !== storage.getItem(key))) {
      return false;
    }
    const target = tab === 0 ? 1 : 0;
    const moved = lists[tab].filter((_, i) => selected.has(i));
    if (moved.length !== selected.size || moved.some(item => worn.has(item.uid))) return false;
    const next = lists.slice();
    next[tab] = lists[tab].filter((_, i) => !selected.has(i));
    next[target] = lists[target].concat(moved);
    transferGear(lists[0], next[0], moved, tab === 0 ? "deposit" : "withdraw");
    const other = tab || target;
    writeLists(storage, [[keys[0], {...stash, inventory: next[0]}], [keys[other], next[other]]]);
    return true;
  }
  return {lists, available, move};
}
