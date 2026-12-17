/* โมเดลต้นไม้และการวางต้นไม้ */
// ต้นไม้: สุ่มแบบคงที่ ข้ามจุดที่ชนอาคาร ถนน สนาม บ่อน้ำ
const inR = (x, y, [rx, ry, rw, rh], m = 0) =>
  x > rx - m && x < rx + rw + m && y > ry - m && y < ry + rh + m;
const blocked = (x, y) =>
  B.some((b) => inR(x, y, [b.x, b.y, b.w, b.d], 25)) ||
  DECO.some((b) => inR(x, y, [b.x, b.y, b.w, b.d], 12)) ||
  ROADS.some((r) => inR(x, y, r, 12)) ||
  inR(x, y, FIELD, 10) ||
  inR(x, y, POND, 15);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/* ---------- ฟังก์ชันวางต้นไม้ (เรียกใช้เพิ่มได้ ต้องอยู่ก่อนบรรทัดสร้างอาคารด้านล่าง) ----------
   addTree(x, y)                  วาง 1 ต้น ณ พิกัด (ไม่เช็คการชน)
   scatterTrees(พื้นที่, จำนวน, ตัวเลือก)
       พื้นที่ = [x, y, กว้าง, ลึก]   สุ่มแบบคงที่ ข้ามอาคาร/ถนน/สนาม/บ่อน้ำอัตโนมัติ
       ตัวเลือก: { ellipse: true  = สุ่มในวงรีของพื้นที่ (ขอบไม่เป็นเหลี่ยม),
                   edge: 0.85     = ขนาดวงรี (0-1) ใช้คู่กับ ellipse,
                   skip: [[x,y,w,d],…] = พื้นที่ที่ไม่ให้ขึ้น,
                   tries: 600     = จำนวนครั้งที่ลองสุ่มสูงสุด }
   treeLine(x1, y1, x2, y2, ระยะห่าง)  วางเรียงเป็นแถว เช่น ริมถนน/ริมรั้ว (ข้ามจุดที่ชน)
   ตัวอย่าง:
     scatterTrees([70, 20, 1020, 850], 25, { skip: [HILL] });   // กระจายทั่วโรงเรียนยกเว้นดอย
     treeLine(100, 40, 600, 40, 40);                              // แถวต้นไม้ตามแนวนอน */
const addTree = (x, y) =>
  (h += `<div class="tree" style="left:${x | 0}px;top:${y | 0}px"><i></i></div>`);
function scatterTrees(area, count, { ellipse = false, edge = 0.85, skip = [], tries = 600 } = {}) {
  const [ax, ay, aw, ad] = area;
  for (let i = 0, n = 0; i < tries && n < count; i++) {
    const x = ax + rnd() * aw,
      y = ay + rnd() * ad;
    if (ellipse) {
      const ex = (x - ax - aw / 2) / (aw / 2),
        ey = (y - ay - ad / 2) / (ad / 2);
      if (ex * ex + ey * ey > edge) continue;
    }
    if (blocked(x, y) || skip.some((r) => inR(x, y, r, 0))) continue;
    addTree(x, y);
    n++;
  }
}
function treeLine(x1, y1, x2, y2, gap = 40) {
  const len = Math.hypot(x2 - x1, y2 - y1),
    k = Math.max(1, Math.round(len / gap));
  for (let i = 0; i <= k; i++) {
    const x = x1 + ((x2 - x1) * i) / k,
      y = y1 + ((y2 - y1) * i) / k;
    if (!blocked(x, y)) addTree(x, y);
  }
}

// ต้นไม้บนดอย (เนินป่ากลางโรงเรียน) เท่านั้น
scatterTrees(HILL, 60, { ellipse: true });
