import { SEATS } from '../land/quiltCountry.js';
// 頼まれごとが済んだかを、いまの地面と座席から確かめる
export function errandDone(e, land, giants) {
  const g = e.giant && giants.find((o) => o.def.id === e.giant);
  switch (e.kind) {
    case 'view': return Math.hypot(g.x - e.from[0], g.z - e.from[1]) < e.within && !g.walking && land.canSee(e.from[0], e.from[1], 5, g.x, g.z, g.def.top * 0.8);
    case 'slide': return land.surface(...e.top) - land.surface(...e.end) >= e.drop;
    case 'pond': return land.waterDepth(...e.at) > 0.8;
    case 'dry': return land.height(...e.at) > 1;
    case 'low': return land.height(...e.at) < e.under;
    case 'near': return !g.walking && Math.hypot(g.x - e.at[0], g.z - e.at[1]) < e.within;
    case 'away': return g.seat?.id !== e.seat && Math.hypot(g.x - 225, g.z - 130) > 60;
    case 'seat': return giants.some((o) => o.seat?.id === e.seat);
    default: return false;
  }
}
// 今どこまで来ているかを数字で返す
export function errandGauge(e, land, giants) {
  const g = e.giant && giants.find((o) => o.def.id === e.giant);
  switch (e.kind) {
    case 'slide': return `drop now ${Math.max(0, Math.round(land.surface(...e.top) - land.surface(...e.end)))} of ${e.drop} m`;
    case 'pond': return `ground now ${land.height(...e.at).toFixed(0)} m above the water`;
    case 'dry': return `water now ${land.waterDepth(...e.at).toFixed(0)} m deep`;
    case 'low': return `pass now ${land.height(...e.at).toFixed(0)} m, wants under ${e.under} m`;
    case 'near': return `${g.def.name} is ${Math.round(Math.hypot(g.x - e.at[0], g.z - e.at[1]))} m off, wants ${e.within} m`;
    case 'view': return `${g.def.name} is ${Math.round(Math.hypot(g.x - e.from[0], g.z - e.from[1]))} m off, wants a clear line`;
    case 'away': return `Press M, pick ${g.def.name}, then another seat.`;
    case 'seat': return `Press M, pick a landmark, then ${SEATS.find((s) => s.id === e.seat).name}.`;
    default: return '';
  }
}
// 行き先に出す場所。席を頼まれた時は、その席そのもの
export function errandSpot(e) {
  const seat = e.seat && SEATS.find((s) => s.id === e.seat);
  return e.at ?? e.end ?? e.from ?? [seat.x, seat.z];
}
