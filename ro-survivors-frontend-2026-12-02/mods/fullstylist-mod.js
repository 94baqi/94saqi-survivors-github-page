/* RO Survivors「暗骨刺客」全身造型 MOD v2（MOD Loader 格式）
 * 在主支內建的「時裝設計師」（南門活動範圍左下角）選單加入新造型：暗骨刺客（男／女），所有職業都能穿。
 * 圖檔在 mods/fullstylist/。不改能力值。
 * 連線時只送出造型代號：同樣載入這個 MOD 的玩家看得到造型，沒有載入的玩家看到原本外觀。
 * 停用：網址加 ?nomod=fullstylist */
(function () {
  "use strict";
  ROMODS.register({ id: "fullstylist", name: "全身造型：暗骨刺客", version: "2", data: { files: {
 "extensions/costumes/catalog.js": {
  "edits": [
   [
    "export const COSTUMES = {\n",
    "export const COSTUMES = {\n  \"bone-assassin\": {\"version\": \"22169e2df4ef\", \"name\": {\"zh-TW\": \"暗骨刺客（男）\", \"en\": \"Bone Assassin (M)\"}, \"gender\": \"m\"},\n  \"bone-assassin-f\": {\"version\": \"7fe4c719b5d8\", \"name\": {\"zh-TW\": \"暗骨刺客（女）\", \"en\": \"Bone Assassin (F)\"}, \"gender\": \"f\"},\n"
   ]
  ]
 },
 "extensions/costumes/renderer.js": {
  "edits": [
   [
    "new URL(`./art/${id}/${file}?v=${version}`, import.meta.url).href",
    "new URL(`${/^bone-assassin(-f)?$/.test(id) ? \"../../mods/fullstylist\" : \"./art\"}/${id}/${file}?v=${version}`, import.meta.url).href"
   ]
  ]
 }
} } });
})();
