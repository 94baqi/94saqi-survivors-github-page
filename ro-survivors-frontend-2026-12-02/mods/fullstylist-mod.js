/* RO Survivors 全身造型 MOD v5（MOD Loader 格式）
 * 在主支內建的「時裝設計師」（南門活動範圍左下角）選單加入新造型：布偶貓甜甜圈（原色／粉紅）、暗骨刺客，男女都有，所有職業都能穿。
 * 圖檔在 mods/fullstylist/。不改能力值。
 * 連線時只送出造型代號：同樣載入這個 MOD 的玩家看得到造型，沒有載入的玩家看到原本外觀。
 * 停用：網址加 ?nomod=fullstylist */
(function () {
  "use strict";
  ROMODS.register({ id: "fullstylist", name: "全身造型：布偶貓、暗骨刺客", version: "5", data: { files: {
 "extensions/costumes/catalog.js": {
  "edits": [
   [
    "export const COSTUMES = {\n",
    "export const COSTUMES = {\n  \"donut-cat\": {\"version\": \"c248480d2f61\", \"name\": {\"zh-TW\": \"布偶貓甜甜圈（男）\", \"en\": \"Donut Ragdoll (M)\"}, \"gender\": \"m\"},\n  \"donut-cat-f\": {\"version\": \"b9cbe62e8330\", \"name\": {\"zh-TW\": \"布偶貓甜甜圈（女）\", \"en\": \"Donut Ragdoll (F)\"}, \"gender\": \"f\"},\n  \"donut-cat-pink\": {\"version\": \"bded921ad5c4\", \"name\": {\"zh-TW\": \"粉紅布偶貓甜甜圈（男）\", \"en\": \"Pink Donut Ragdoll (M)\"}, \"gender\": \"m\"},\n  \"donut-cat-pink-f\": {\"version\": \"6ba4395d2cae\", \"name\": {\"zh-TW\": \"粉紅布偶貓甜甜圈（女）\", \"en\": \"Pink Donut Ragdoll (F)\"}, \"gender\": \"f\"},\n  \"bone-assassin\": {\"version\": \"50dc2d4329db\", \"name\": {\"zh-TW\": \"暗骨刺客（男）\", \"en\": \"Bone Assassin (M)\"}, \"gender\": \"m\"},\n  \"bone-assassin-f\": {\"version\": \"b555b61840ee\", \"name\": {\"zh-TW\": \"暗骨刺客（女）\", \"en\": \"Bone Assassin (F)\"}, \"gender\": \"f\"},\n"
   ]
  ]
 },
 "extensions/costumes/renderer.js": {
  "edits": [
   [
    "new URL(`./art/${id}/${file}?v=${version}`, import.meta.url).href",
    "new URL(`${/^(bone-assassin|donut-cat)/.test(id) ? \"../../mods/fullstylist\" : \"./art\"}/${id}/${file}?v=${version}`, import.meta.url).href"
   ]
  ]
 }
} } });
})();
