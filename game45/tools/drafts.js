// 設計中の階の下書き（node tools/solve_drafts.js で検証）
module.exports = [
  // 12階候補：零時に入替を覚えさせ、自分から砲兵の射線へ入れかわらせる
  { id: 124, par: 4, trick: 'borrowed', map: ['.....', '.....', '.....', '.....', '#....'], units: [
    { k: 'thief', x: 3, y: 3 },
    { k: 'boss', x: 2, y: 0, o: 1, hp: 5, face: 1 },
    { k: 'cannon', x: 4, y: 0, o: 2, face: 1 },
    { k: 'mirror', x: 0, y: 2, o: 3, face: 2 },
    { k: 'cannon', x: 3, y: 1, o: 4, face: 2 }] },
  { id: 125, par: 4, trick: 'borrowed', map: ['.....', '.....', '.....', '.....', '#....'], units: [
    { k: 'thief', x: 3, y: 3 },
    { k: 'boss', x: 2, y: 0, o: 1, hp: 5, face: 1 },
    { k: 'mirror', x: 0, y: 2, o: 2, face: 2 },
    { k: 'cannon', x: 3, y: 1, o: 3, face: 2 }] },
  { id: 126, par: 5, trick: 'borrowed', map: ['.....', '.....', '.....', '.....', '#....'], units: [
    { k: 'thief', x: 3, y: 3 },
    { k: 'boss', x: 2, y: 0, o: 1, hp: 6, face: 1 },
    { k: 'mirror', x: 0, y: 2, o: 2, face: 2 },
    { k: 'cannon', x: 3, y: 1, o: 3, face: 2 },
    { k: 'cannon', x: 0, y: 0, o: 4, face: 1 }] },
  { id: 127, par: 5, trick: 'borrowed', map: ['.....', '.....', '.....', '.....', '#....'], units: [
    { k: 'thief', x: 3, y: 3 },
    { k: 'boss', x: 2, y: 0, o: 1, hp: 6, face: 1 },
    { k: 'mirror', x: 0, y: 2, o: 2, face: 2 },
    { k: 'cannon', x: 3, y: 1, o: 3, face: 2 },
    { k: 'bomber', x: 4, y: 4, o: 4, face: 0 }] }
];
