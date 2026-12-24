// 真ん中へ集める 6 つの丸い物。重くて誰にも持てないので、地面に運ばせる。
// fold は、歩くランドマークが引きずる布のしわにどれだけ乗るか。0 なら坂でしか動かない。
export const ROLLS = {
  light: { fold: 1, how: 'It is light, and follows any landmark that walks past it to the Middle.' },
  sticky: { fold: 0.4, how: 'It is sticky. Seat somebody on the far side of it first, then call them to the Button.' },
  heavy: { fold: 0, how: 'It is too heavy to follow. Seat 55 tons or more on Night Cap behind it, then call them to the Button.' },
};
export const PARTY_THINGS = [
  { id: 'melon', roll: 'light', name: 'the Great Melon', short: 'Melon', town: 'crumbly', x: -118, z: 268, r: 5.4, colour: '#43b649', plea: 'Crumbly grew a melon. Nobody asked how it gets to the party.' },
  { id: 'pudding', roll: 'sticky', name: 'the Plum Pudding', short: 'Pudding', town: 'dotton', x: -372, z: 196, r: 5, colour: '#8a4a3a', plea: 'Dotton boiled a pudding for a week. It will not fit through a door.' },
  { id: 'glitter', roll: 'sticky', name: 'the Mirror Ball', short: 'Mirror ball', town: 'stripham', x: 58, z: -430, r: 5.6, colour: '#d6e2f5', plea: 'Stripham wants dancing. The mirror ball is on the wrong side of the downs.' },
  { id: 'moon', roll: 'heavy', name: 'the Cheese Moon', short: 'Cheese', town: 'starby', x: 345, z: -262, r: 6, colour: '#ffd34d', plea: 'Starby took the moon down to lend it. It is mostly cheese.' },
  { id: 'beach', roll: 'light', name: 'the Beach Ball', short: 'Beach ball', town: 'soapham', x: 415, z: 20, r: 6.4, colour: '#ff5a6e', plea: 'Soapham blew up a beach ball and ran out of beach.' },
  { id: 'bowl', roll: 'light', name: 'the Bowling Ball', short: 'Bowling ball', town: 'zigby', x: -292, z: -352, r: 4.8, colour: '#3b2a7a', plea: 'Zigby lives behind the Bolster. So does their bowling ball.' },
];
