/* ถนน ทางเดิน เนินป่า สนาม บ่อน้ำ */
/* ผังตามรูปที่แนบ (พิกัดแปลงด้วย P ใน data.js)
   ส้ม = ถนน/ทางเดิน (o)   ฟ้า = ทางเดินมีหลังคา (w)   น้ำตาล = ถนนดิน (d) */
const R = (x, y, w, d, k) => {
  const p = P(x, y, w, d);
  return [p.x, p.y, p.w, p.d, k];
};
const ROADS = [
  R(215, 330, 200, 28, 'o'),
  R(468, 615, 290, 28, 'o'),
  R(735, 630, 22, 120, 'o'),
  R(388, 712, 370, 34, 'o'),
  R(150, 822, 400, 14, 'o'),
  R(140, 720, 20, 200, 'o'),
  R(505, 795, 20, 200, 'd'),
  R(712, 750, 24, 240, 'd'),
  R(505, 990, 230, 40, 'd'),
  R(52, 617, 100, 18, 'o'),
  R(375, 300, 25, 330, 'w'),
  R(95, 610, 275, 28, 'w'),
  R(445, 705, 22, 70, 'w'),
  R(403, 812, 22, 26, 'w'),
];
ROADS.forEach(([x, y, w, d, k]) => {
  if (k === 'w') h += archBuild(x, y, w, d); // ทางเดินมีหลังคาแบบโค้ง
  else
    h += `<div class="road ${k} ${w >= d ? 'h' : 'v'}${Math.min(w, d) < 16 ? ' nc' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px"></div>`;
});
// เนินป่ากลางโรงเรียน, สนามฟุตบอล, บ่อน้ำ
const _h = P(410, 170, 390, 430),
  _f = P(806, 248, 410, 560),
  _p = P(595, 910, 100, 100);
const HILL = [_h.x, _h.y, _h.w, _h.d],
  FIELD = [_f.x, _f.y, _f.w, _f.d],
  POND = [_p.x, _p.y, _p.w, _p.d];
h += `<div class="park" style="left:${HILL[0]}px;top:${HILL[1]}px;width:${HILL[2]}px;height:${HILL[3]}px;border-radius:48%"></div>`;
h += `<div class="field" style="left:${FIELD[0]}px;top:${FIELD[1]}px;width:${FIELD[2]}px;height:${FIELD[3]}px;border-radius:150px"></div>`;
h += `<div class="pond" style="left:${POND[0]}px;top:${POND[1]}px;width:${POND[2]}px;height:${POND[3]}px"></div>`;
