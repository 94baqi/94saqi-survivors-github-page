// Ask the librarian: a button at the south gate that answers questions about the
// game from the Wiki and the character in play. Turn it off with ?nomod=guide.
// The answers come from server/guide-server.mjs; see server/GAME-GUIDE.md.

export const guide = {
  id: "guide", apiVersion: 1,
  hooks: {
    town({ map, language, character, openWiki }) {
      // The librarian only reads and writes Traditional Chinese.
      const root = document.getElementById("south-gate-town");
      if (map !== "prt_fild08" || !/^zh/i.test(language) || !root) return;
      let panel, closed = false;
      const styles = document.createElement("link");
      styles.rel = "stylesheet";
      styles.href = new URL("./guide.css", import.meta.url).href;
      const button = document.createElement("button");
      button.type = "button";
      button.id = "guide-open";
      button.className = "ro-btn guide-open";
      button.textContent = "問圖書館員";
      button.setAttribute("aria-expanded", "false");
      // Space and Enter press the button instead of talking to the nearest NPC.
      button.onkeydown = event => { if (event.key === "Enter" || event.key === " ") event.stopPropagation(); };
      button.onclick = async () => {
        if (panel) return panel.toggle();
        button.disabled = true;
        try {
          const { mountPanel } = await import("./panel.js");
          if (closed) return;
          panel = mountPanel({ root, button, character, openWiki });
          panel.toggle();
        } catch (error) { console.warn("[guide]", error); }
        finally { button.disabled = false; }
      };
      root.append(styles, button);
      return () => { closed = true; panel?.close(); button.remove(); styles.remove(); };
    },
  },
};
