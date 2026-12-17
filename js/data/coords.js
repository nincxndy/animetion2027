/* แปลงพิกัดผัง -> แผนที่ 3D */
/* ---------- แปลงพิกัดจากรูปผัง (1384x1136 px) -> พิกัดแผนที่ 3D (1200x900) ----------
   P(x,y,w,d) รับค่าเป็นพิกัดพิกเซลในรูปที่แนบ แล้วคืนค่า {x,y,w,d} ของแผนที่ */
const SC = 0.78,
  OX = 60,
  OY = 5;
const P = (x, y, w, d) => ({
  x: Math.round(x * SC + OX),
  y: Math.round(y * SC + OY),
  w: Math.round(w * SC),
  d: Math.round(d * SC),
});

const PZ = (x, y, w, d, h) => ({
  x: Math.round(x * SC + OX),
  y: Math.round(y * SC + OY),
  w: Math.round(w * SC),
  d: Math.round(d * SC),
  h: Math.round(h * SC),
});
