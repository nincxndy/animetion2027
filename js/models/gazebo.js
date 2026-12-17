/* โมเดลโดมที่นั่ง */
/* ---------- โดมที่นั่ง (ตามรูป): พื้นไม้ + เสาขาว + หลังคาเทาขอบส้ม + โต๊ะหินอ่อน 4 ที่นั่ง ----------
   ประกอบจากกล่องหลายชิ้น (z = ยกสูงจากพื้น, cls = คลาสสไตล์, noshadow = ไม่มีเงา) */
(() => {
  const g = P(450, 782, 46, 54),
    cx = g.x + g.w / 2,
    cy = g.y + g.d / 2,
    add = (o) => DECO.push({ name: "", fh: 1, c: "#ffffff", noshadow: 1, ...o });
  // พื้นไม้ (ป้ายชื่ออยู่ที่ชิ้นนี้)
  add({ name: "โดมที่นั่ง", label: 1, x: g.x, y: g.y, w: g.w, d: g.d, fh: 3, c: "#8a5a3a", cls: "deck-item", noshadow: 0 });
  // เสาขาว 4 ต้น
  [[1, 1], [g.w - 4, 1], [1, g.d - 4], [g.w - 4, g.d - 4]].forEach(([dx, dy]) =>
    add({ x: g.x + dx, y: g.y + dy, w: 3, d: 3, fh: 28, z: 3 }));
  // หลังคาเมทัลชีท
  add({ x: g.x - 2, y: g.y - 2, w: g.w + 4, d: g.d + 4, fh: 1, c: "#dccb98", roof: "carport", roofH: 31, roofColor: "#aab2bd", cls: "gz-roof" });
  // โต๊ะหินอ่อน: ขาตั้ง + แผ่นท็อป
  add({ x: Math.round(cx - 2.5), y: Math.round(cy - 2.5), w: 5, d: 5, fh: 8, z: 3, c: "#e5e7eb", cls: "marble-item" });
  add({ x: Math.round(cx - 7), y: Math.round(cy - 7), w: 14, d: 14, fh: 3, z: 11, c: "#f4f4f8", cls: "marble-item" });
  // เก้าอี้หินอ่อน 4 ตัว (เหนือ/ใต้/ตะวันตก/ตะวันออก)
  [[-3.5, -16], [-3.5, 9], [-16, -3.5], [9, -3.5]].forEach(([dx, dy]) =>
    add({ x: Math.round(cx + dx), y: Math.round(cy + dy), w: 7, d: 7, fh: 6, z: 3, c: "#eceef3", cls: "marble-item" }));
})();
