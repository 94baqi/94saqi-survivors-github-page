// The costume tab the MOD adds to the stylist.
import { artURL } from "./renderer.js";

const node = (tag, className = "", text = "") => {
  const result = document.createElement(tag);
  result.className = className;
  result.textContent = text;
  return result;
};
let styles;

export function mountTab({ panel, draft, say, changed, useTab }, costumes) {
  if (!styles) {
    styles = Object.assign(document.createElement("link"), { rel: "stylesheet", href: new URL("./costumes.css", import.meta.url).href });
    document.head.append(styles);
  }
  const nameOf = ({ name }) => {
    const any = name.en ?? Object.values(name)[0];
    return say(name.es ?? any, any, name["zh-TW"] ?? any, name["pt-BR"] ?? any, name.ja ?? any);
  };
  const form = panel.querySelector(".form-col"), note = form.querySelector(".info-panel");
  const fields = [...form.children].filter(child => child !== note);
  const styleTab = node("button", "tab-btn", say("Estilo", "Style", "造型", "Estilo", "スタイル"));
  const costumeTab = node("button", "tab-btn", say("Trajes", "Costumes", "時裝", "Trajes", "衣装"));
  const tabs = node("div", "tabs costume-tabs"), page = node("div"), list = node("div", "costume-list");
  styleTab.dataset.stTab = "style";
  costumeTab.dataset.stTab = "costume";
  tabs.append(styleTab, costumeTab);
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", costumeTab.textContent);

  const entries = [null, ...Object.keys(costumes)].map(id => {
    const costume = costumes[id], button = node("button", "costume-option"), text = node("span");
    button.type = "button";
    button.dataset.costume = id ?? "";
    if (costume) {
      const image = document.createElement("img");
      image.src = artURL(id, "portrait.webp", costume.version);
      image.alt = "";
      button.append(image);
      text.append(node("b", "", nameOf(costume)));
      if (!["any", draft.gender].includes(costume.gender)) {
        button.disabled = true;
        text.append(node("small", "", costume.gender === "f"
          ? say("Solo para personajes femeninos", "Female characters only", "僅限女性角色", "Só para personagens femininas", "女性キャラクター専用")
          : say("Solo para personajes masculinos", "Male characters only", "僅限男性角色", "Só para personagens masculinos", "男性キャラクター専用")));
      }
    } else {
      const blank = node("span", "costume-none");
      blank.setAttribute("aria-hidden", "true");
      button.append(blank);
      text.append(node("b", "", say("Aspecto normal", "Normal look", "原本外觀", "Visual normal", "通常の見た目")));
    }
    button.append(text);
    button.onclick = () => { draft.costume = id ?? undefined; changed(); };
    return button;
  });
  list.append(...entries);
  const label = node("label", "costume-effects"), effects = document.createElement("input");
  effects.type = "checkbox";
  label.append(effects, node("span", "", say("Mostrar efectos del traje", "Show costume effects", "顯示時裝特效", "Mostrar efeitos do traje", "衣装のエフェクトを表示")));
  page.append(list, label);
  form.prepend(tabs, page);

  let open = false;
  effects.onchange = () => { draft.costumeFx = effects.checked ? undefined : false; changed(); };
  styleTab.onclick = () => { open = false; changed(); };
  costumeTab.onclick = () => { open = true; changed(); };
  const worn = () => Object.hasOwn(costumes, draft.costume ?? "") ? costumes[draft.costume] : null;
  useTab({
    // Hair and dyes cannot be judged under a costume, so the first tab previews the normal look.
    showsCustomLook: () => open,
    refresh() {
      styleTab.classList.toggle("active", !open);
      costumeTab.classList.toggle("active", open);
      page.hidden = !open;
      for (const field of fields) field.hidden = open;
      for (const button of entries) {
        const on = button.dataset.costume === (worn() ? draft.costume : "");
        button.classList.toggle("active", on);
        button.setAttribute("aria-pressed", String(on));
      }
      effects.checked = draft.costumeFx !== false;
      effects.disabled = !worn();
    },
    note() {
      if (open) return say(
        "Un traje cubre todo el personaje, también el arma y los adornos de cabeza. No cambia tus estadísticas. Los demás jugadores también lo ven.",
        "A costume covers the whole character, including weapons and headgear. It does not change your stats. Other players see it too.",
        "時裝會蓋住整個角色，武器和頭飾也不會顯示。能力值不變。其他玩家也看得到。",
        "O traje cobre o personagem inteiro, inclusive a arma e os acessórios de cabeça. Não muda seus atributos. Os outros jogadores também o veem.",
        "衣装は武器や頭装備も含めて全身を覆います。能力値は変わりません。他のプレイヤーにも表示されます。");
      return worn() && say(
        "Llevas un traje. El peinado y los colores se verán al volver al aspecto normal.",
        "You are wearing a costume. Hair and colors show again with the normal look.",
        "目前穿著時裝。換回原本外觀後，就會顯示這裡的髮型和顏色。",
        "Você está usando um traje. O penteado e as cores voltam a aparecer com o visual normal.",
        "衣装を着用中です。髪型と色は通常の見た目に戻すと表示されます。");
    },
  });
  return () => {
    tabs.remove();
    page.remove();
    for (const field of fields) field.hidden = false;
  };
}
