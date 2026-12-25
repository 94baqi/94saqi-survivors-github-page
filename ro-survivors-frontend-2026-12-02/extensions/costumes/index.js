// Costumes: full-body outfits chosen at the stylist and seen by everyone with this MOD.
//
// A costume is only a picture. It never touches stats, gender, hair, dyes or gear.
// Add your own art without touching code: see docs/costumes.md.

// Nothing else is downloaded until a costume is worn, seen or chosen.
const loaded = new Map();
function load(name, start) {
  if (!loaded.has(name)) loaded.set(name, start().catch(error => { loaded.delete(name); throw error; }));
  return loaded.get(name);
}
const catalog = () => load("catalog", () => import("./catalog.js"));

export const costumes = {
  id: "costumes", apiVersion: 1,
  // An id this copy of the game does not know is left to the normal look.
  async composeLook({ look, Sheet, assets }) {
    if (typeof look?.costume !== "string") return null;
    const { COSTUMES } = await catalog();
    const costume = Object.hasOwn(COSTUMES, look.costume) ? COSTUMES[look.costume] : null;
    if (!costume || !["any", look.gender].includes(costume.gender)) return null;
    const { compose } = await load("renderer", () => import("./renderer.js"));
    return compose(look, costume.version, Sheet, assets);
  },
  hooks: {
    stylist(context) {
      let dispose, closed = false;
      Promise.all([load("stylist", () => import("./stylist.js")), catalog()])
        .then(([{ mountTab }, { COSTUMES }]) => { if (!closed) dispose = mountTab(context, COSTUMES); })
        .catch(error => console.warn("[costumes]", error));
      return () => { closed = true; dispose?.(); };
    },
  },
};
