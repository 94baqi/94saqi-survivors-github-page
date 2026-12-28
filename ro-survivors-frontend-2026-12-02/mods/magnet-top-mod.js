/* RO Survivors「小地圖磁鐵置頂」MOD v1（MOD Loader 格式）
 * 小地圖原本先畫磁鐵、再畫裝備／卡片等掉落物，掉落物一多就會把磁鐵蓋住。
 * 這個 MOD 只把磁鐵的繪製順序移到掉落物、隊友、王的標記之後，只有自己的箭頭在它上面。
 * 圖示大小、掉落率、拾取方式都不變。
 * 停用：網址加 ?nomod=magnet-top */
(function () {
  "use strict";
  var MAGNET = 'for(const F of t.pickups){if(F.dead||F.kind!=="magnet")continue;const[V,J]=R(F.x,F.y),ne=2.6*i,oe=ne*.9;for(let Ie=0;Ie<2;Ie++)p.beginPath(),p.moveTo(V-ne,J-oe),p.lineTo(V-ne,J),p.arc(V,J,ne,Math.PI,0,!0),p.lineTo(V+ne,J-oe),p.strokeStyle=Ie?"#ff3b4a":"#1d2d57",p.lineWidth=(Ie?1.8:3.4)*i,p.stroke()}';
  var PLAYER = "p.globalAlpha=1;const[Y,G]=R(n.x,n.y),";   // 最後才畫的玩家箭頭
  ROMODS.register({
    id: "magnettop", name: "小地圖磁鐵置頂", version: "1",
    data: { main: [
      [MAGNET, ""],
      [PLAYER, "p.globalAlpha=1;" + MAGNET + PLAYER.slice("p.globalAlpha=1;".length)]
    ] }
  });
})();
