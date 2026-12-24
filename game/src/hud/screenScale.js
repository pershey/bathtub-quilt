// 1280x800 を基準に、画面の大きさに合わせて札と文字を拡大する
export const screenScale = { k: 1 };
export function fitCards() {
  screenScale.k = Math.max(0.72, Math.min(2.4, Math.min(innerWidth / 1280, innerHeight / 800)));
  for (const id of ['hud', 'panel', 'title', 'record']) {
    document.getElementById(id).style.zoom = screenScale.k;
  }
}
