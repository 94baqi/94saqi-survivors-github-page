import { sanitizeProgress } from "./progress.js";

const examples = ["我現在能打哪些關卡？", "精煉有什麼風險？", "波利卡片在哪裡掉？"];
const patience = 25000;

export function serverURL(value, base = document.baseURI) {
  const url = new URL(value, base), page = new URL(base);
  const local = url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash || !(url.protocol === "https:" || url.origin === page.origin || local)) throw Error("Invalid guide server");
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Everything the server sends is shown as text, never as HTML.
export function renderAnswer(result, openWiki) {
  const body = document.createDocumentFragment(), shown = new Set();
  const sources = Array.isArray(result.sources) ? result.sources : [];
  const links = entries => {
    const row = element("div", "guide-links");
    for (const source of entries) {
      const id = JSON.stringify([source?.section, source?.key, source?.entry]);
      if (typeof source?.title !== "string" || shown.has(id)) continue;
      shown.add(id);
      if (source.section === "save") { row.append(element("span", "guide-save", "依據目前角色存檔")); continue; }
      const link = element("button", "guide-link");
      const chapter = [source.path].flat().filter(name => typeof name === "string").slice(0, 2).join(" › ");
      link.type = "button";
      link.append(element("b", "", source.title), element("small", "", chapter || "Wiki"));
      link.setAttribute("aria-label", `在 Wiki 開啟「${source.title}」`);
      link.onclick = () => openWiki(source.section, { target: source.key, entry: source.entry });
      row.append(link);
    }
    return row.children.length ? row : "";
  };
  if (Array.isArray(result.blocks) && result.blocks.length) {
    for (const block of result.blocks) {
      const section = element("section", "guide-block");
      if (block.title) section.append(element("h4", "", block.title));
      if (block.text) section.append(element("p", "", block.text));
      if (block.items?.length) {
        const list = element("ul");
        list.append(...block.items.map(item => element("li", "", item)));
        section.append(list);
      }
      section.append(links((block.sources ?? []).map(index => sources[index])));
      body.append(section);
    }
  } else body.append(element("p", "", result.answer));
  if (Array.isArray(result.related) && result.related.length)
    body.append(element("p", "guide-related", "這些 Wiki 條目可能相關："), links(result.related));
  return body;
}

export function mountPanel({ root, button, character, openWiki }) {
  const panel = element("section", "ro-window guide-panel");
  panel.id = "guide-panel";
  panel.hidden = true;
  panel.dataset.modWindow = "";
  panel.setAttribute("aria-label", "問圖書館員");
  panel.innerHTML = `
    <div class="ro-title"><span>問圖書館員</span><button type="button" class="ro-btn small guide-close">關閉</button></div>
    <div class="guide-log" role="log" aria-live="polite" tabindex="0" aria-label="問答紀錄"></div>
    <form class="guide-form">
      <textarea class="ro-input" rows="1" maxlength="500" enterkeyhint="send" aria-label="想問的遊戲問題" placeholder="職業、裝備、關卡、機制…"></textarea>
      <button class="ro-btn primary" type="submit">送出</button>
      <small>AI 依 Wiki 與角色進度回答，可能出錯。不會送出角色名稱與帳號。</small>
    </form>`;
  root.append(panel);
  button.setAttribute("aria-controls", panel.id);
  const log = panel.querySelector(".guide-log"), form = panel.querySelector("form");
  const input = form.querySelector("textarea"), send = form.querySelector("button");
  let request = null, disposed = false, server;

  function message(who, ...content) {
    const article = element("article", `guide-message guide-${who}`);
    article.append(...content);
    log.append(article);
    while (log.children.length > 40) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
    return article;
  }
  const welcome = message("librarian", element("p", "", "想知道什麼？我會查 Wiki 和你目前的角色進度，並附上可以直接翻開的條目。"));
  const starters = element("div", "guide-examples");
  for (const text of examples) {
    const example = element("button", "ro-btn small", text);
    example.type = "button";
    example.onclick = () => void ask(text);
    starters.append(example);
  }
  welcome.append(starters);

  async function connect(signal) {
    const response = await fetch(new URL("./guide-config.json", import.meta.url), { cache: "no-store", credentials: "omit", signal });
    const config = response.ok ? await response.json() : null;
    if (!config?.enabled) throw Error("問答服務目前沒有開放。");
    return serverURL(config.serverUrl);
  }

  async function ask(question) {
    question = question.trim().slice(0, 500);
    if (disposed || request || !question) return;
    starters.remove();
    message("player", element("p", "", question));
    const reply = message("librarian", element("p", "guide-wait", "正在翻閱 Wiki…"));
    const controller = request = new AbortController();
    const timer = setTimeout(() => controller.abort(), patience);
    send.disabled = true;
    let content;
    try {
      server ??= await connect(controller.signal);
      // Read the save for every question: gear and progress change between them.
      const response = await fetch(new URL("ask", server), { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, progress: sanitizeProgress(character()) }),
        cache: "no-store", credentials: "omit", redirect: "error", signal: controller.signal });
      const result = await response.json();
      if (!response.ok) throw Object.assign(Error(), { reason: typeof result.error === "string" ? result.error.slice(0, 100) : "" });
      if (!["answered", "refused", "unknown"].includes(result.status) || typeof result.answer !== "string") throw Error("Invalid answer");
      content = renderAnswer(result, openWiki);
      reply.dataset.status = result.status;
    } catch (error) {
      if (disposed) return;
      console.warn("[guide]", error);
      content = document.createDocumentFragment();
      const retry = element("button", "ro-btn small", "再問一次");
      retry.type = "button";
      retry.onclick = () => { if (!request) { retry.remove(); void ask(question); } };
      content.append(element("p", "", controller.signal.aborted ? "查太久了，請再問一次。" : error.reason || "暫時連不上圖書館員，請確認網路後再試。"), retry);
      reply.dataset.status = "error";
    } finally {
      clearTimeout(timer);
      if (request === controller) request = null;
      send.disabled = false;
    }
    if (disposed) return;
    reply.replaceChildren(content);
    // Long answers start at their first line, below the question.
    log.scrollTop = reply.previousElementSibling.offsetTop - log.offsetTop - 8;
  }

  const grow = () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight + 2, 110) + "px"; };
  input.oninput = grow;
  form.onsubmit = event => {
    event.preventDefault();
    if (request || !input.value.trim()) return;
    void ask(input.value);
    input.value = "";
    grow();
  };
  function toggle(open = panel.hidden) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    (open ? input : button).focus({ preventScroll: true });
  }
  panel.querySelector(".guide-close").onclick = () => toggle(false);
  // Typing must not walk the character. Key releases still reach the game, so
  // a key held while opening this window does not get stuck.
  panel.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.isComposing) return;
    if (event.key === "Escape") { event.preventDefault(); toggle(false); }
    else if (event.key === "Enter" && !event.shiftKey && event.target === input) { event.preventDefault(); form.requestSubmit(); }
  });
  return { toggle, close() { disposed = true; request?.abort(); panel.remove(); } };
}
