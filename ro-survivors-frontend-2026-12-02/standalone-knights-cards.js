// Chivalry uses the same stack for both Raydrics, and reuses the original
// Rideword (Clock Tower) and Khalitzburg (Churchyard) entries.
export function linkKnightsDrops(drops) {
  drops.hall_rideword = drops.rideword;
  drops.hall_khalitzburg = drops.khalitzburg;
  drops.mighty_raydric = drops.raydric;
}

export const GIANT_WHISPER = Object.freeze({ threshold: 80, atk: 20, hp: .03, crit: .03 });

const DARK_ILLUSION_SET_HP = .10;

export function registerKnightsCards(define, { neutral, flee, dex, extra, text }) {
  define(4133, "raydric", "garment", [neutral(.20)]);
  define(4187, "raydric_archer", "accessory", [
    dex(2),
    extra("basicAttackSpeed", amount => {
      const percent = Math.round(amount * 100) + "%";
      return text(
        `+${percent} de velocidad de ataque básico`, `+${percent} basic attack speed`,
        `普攻速度 +${percent}`, `+${percent} de velocidade de ataque básico`, `通常攻撃速度 +${percent}`
      );
    })(.05),
  ]);
  define(4253, "alice", "shield", [
    extra("aliceGuard", amount => {
      const percent = Math.round(amount * 100) + "%";
      return text(
        `Daño físico recibido de minijefes y MVP -${percent}, de monstruos normales y élites +${percent}.`,
        `Physical damage taken from minibosses and MVPs -${percent}, from normal and elite monsters +${percent}.`,
        `受到小王與 MVP 的物理傷害 -${percent}，受到一般怪物與菁英怪的物理傷害 +${percent}。`,
        `Dano físico recebido de minichefes e MVPs -${percent}, de monstros normais e de elite +${percent}.`,
        `中ボス・MVPから受ける物理ダメージ-${percent}、一般・エリートからは+${percent}。`
      );
    })(.40),
  ]);
  // As on Orc Baby, RO's FLEE +10 maps to two percentage points here.
  define(4303, "whisper_boss", "garment", [
    flee(.02), extra("giantWhisper", copies => {
      const str = "STR ≥ 80 → ATK +" + GIANT_WHISPER.atk * copies;
      const vit = "VIT ≥ 80 → HP +" + Math.round(GIANT_WHISPER.hp * copies * 100) + "%";
      const luk = "LUK ≥ 80 → CRI +" + Math.round(GIANT_WHISPER.crit * copies * 100) + "%";
      const bonuses = [str, vit, luk].join("\n");
      return text("Atributos base\n", "Base attributes\n", "依基本素質分別判定\n", "Atributos base\n", "基本ステータスで個別判定\n") + bonuses;
    })(1),
  ]);
  define(4169, "dark_illusion", "headgear", [
    extra("darkIllusion", amount => {
      const percent = Math.round(100 * amount) + "%";
      const hp = Math.round(100 * DARK_ILLUSION_SET_HP) + "%";
      return text(
        `Tiempo de lanzamiento -${percent}. Con la carta Dark Lord, PS máx. +${hp}.`,
        `Cast time -${percent}. With Dark Lord Card, Max HP +${hp}.`,
        `詠唱時間 -${percent}。搭配黑暗之王卡片時，最大 HP +${hp}。`,
        `Tempo de conjuração -${percent}. Com a Carta Senhor das Trevas, HP máx. +${hp}.`,
        `詠唱時間-${percent}。ダークロードカードと共に装備時、最大HP+${hp}。`
      );
    })(.20),
  ]);
}

// Read the character’s allocation before equipment, talents and buffs.
export function applyKnightsCardStats(stats, base) {
  const ext = stats.ext, copies = ext.giantWhisper;
  if (copies) {
    if (base.str >= GIANT_WHISPER.threshold) stats.atk += copies * GIANT_WHISPER.atk;
    if (base.vit >= GIANT_WHISPER.threshold) ext.giantWhisperHp = copies * GIANT_WHISPER.hp;
    if (base.luk >= GIANT_WHISPER.threshold) stats.critChance += copies * GIANT_WHISPER.crit;
  }
}

export function knightsHpFactor(ext) {
  const setHp = ext.darkIllusion && ext.darkLordMeteorChance ? DARK_ILLUSION_SET_HP : 0;
  return 1 + (ext.giantWhisperHp ?? 0) + setHp;
}

export function variableCastFactor(ext) {
  return Math.max(0, 1 - (ext?.darkIllusion ?? 0));
}

// Circle bursts and rain use a shared effect type. Keep weapon strikes,
// charges and arrows physical even when the weapon itself has an element.
const magicBursts = new Set(["blaze", "fire", "dark", "holy", "thunder", "water", "shaman", "sound"]);
export function isMagicBurst(effect) {
  return magicBursts.has(effect);
}

export function aliceHitFactor(guard, boss) {
  return boss ? Math.max(0, 1 - guard) : 1 + guard;
}
