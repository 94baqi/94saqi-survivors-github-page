import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { skillFits, WAR_WEAPONS } from "../ro-survivors-frontend-2026-12-02/standalone-guild-war-rules.js";

// Load the shipped skill factories without starting the renderer.
globalThis.document = {
  createElement: () => ({ relList: { supports: () => true }, getContext: () => ({}) }),
  addEventListener() {}, querySelectorAll: () => [],
};
globalThis.window = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
globalThis.localStorage = { getItem() {}, setItem() {} };
globalThis.location = new URL("http://localhost/");
const path = new URL("../ro-survivors-frontend-2026-12-02/build/soul_linker-JI7_ZzFw.js", import.meta.url);
const { g: skills, d: talents, bg: items } = await import(path);
const spears = ["창", "양손창"];

test("the spear throw needs a one-handed or two-handed spear", () => {
  assert.deepEqual(skills.spear_boomerang.weapons, spears);
  // The other spear skills keep working with any weapon.
  for (const id of ["pierce", "brandish_spear"]) assert.equal(skills[id].weapons, undefined, id);
});

test("the talent that throws the spear for free needs a spear too", () => {
  assert.deepEqual(talents["knight.1.s2af"].weapons, spears);
});

test("guild war loadouts follow the same rule", () => {
  for (const [id, weapon] of Object.entries(WAR_WEAPONS)) {
    if (!weapon.jobs.includes("knight")) continue;
    assert.equal(skillFits("spear_boomerang", id), spears.includes(items[weapon.id].wtype), weapon.name);
  }
});

test("the description names the requirement in every language", () => {
  const source = readFileSync(path, "utf8");
  const key = "Lanzas tu lanza: atraviesa a todos los enemigos y vuelve a tus manos. Requiere lanza.";
  assert.match(skills.spear_boomerang.desc(1), /Requires a spear\.$/);
  assert.equal(source.split("Lanzas tu lanza: atraviesa").length, source.split(key).length);
  for (const text of ["Requires a spear.", "槍が必要。", "Requer lança.", "需要單手矛或雙手矛。"]) {
    assert.ok(source.includes(text + '"'), text);
  }
});
